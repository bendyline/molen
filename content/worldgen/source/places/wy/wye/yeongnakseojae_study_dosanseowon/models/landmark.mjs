import {
  fbox,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  post: { slot: 'trim', graph: 'wood_vertical', roughness: 0.98 },
  board: { slot: 'door', graph: 'wood_vertical', roughness: 0.97 },
  timber: { slot: 'trim', graph: 'wood_plain', roughness: 0.96 },
  lime: { slot: 'wall', graph: 'plaster_lime', roughness: 0.98 },
  stone: { slot: 'foundation', graph: 'stone_drywall', roughness: 0.98 },
  tread: { slot: 'trim', graph: 'stone_granite', roughness: 0.98 },
  tile: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.96 },
  paint: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.94 },
};
const slate = ['53657b', '667487', '637386', '6c7d8c', '596a7b', '778493'].map(rgb);
const stone = ['aaa496', 'b9b4a6', 'c4bfb2', 'a49f94', 'b1ab99'].map(rgb);
const wood = ['6d5448', '795d4e', '795c51', '7c6356', '785b50', '857065'].map(rgb);
const darkwood = rgb('60483f'),
  framing = rgb('715041'),
  deckwood = rgb('947363');
const chalk = rgb('e4e0d2'),
  ivory = rgb('d6d6c7'),
  shadowLime = rgb('d5d3c6'),
  inner = rgb('9c9380');
const beam = rgb('4f746a'),
  fascia = rgb('527b71'),
  mint = rgb('79a69b');
const patina = rgb('6b958b'),
  teal = rgb('678c83'),
  paleTeal = rgb('82a99f');
const letter = rgb('d9c69b'),
  dark = rgb('2c2926'),
  tileEnd = rgb('a0aab4');
const {
  axis,
  front,
  shape: { pad, deck, room, roof, opening, stair, workBay },
} = site;
const P = (u, y, v) => [u * axis[0] + v * front[0], y, u * axis[1] + v * front[1]];
const F = { P };
const D = deck.top;
const box = (out, slot, a, b, y, h, v, w, c, bottom = false) =>
  fbox(out, slot, F, a, b, y, h, v, w, c, { bottom });
function face(out, slot, coords, color, dir) {
  const [a, b, c, d] = coords.map((row) => P(...row));
  const x = b.map((n, i) => n - a[i]),
    y = c.map((n, i) => n - a[i]);
  const n = [x[1] * y[2] - x[2] * y[1], x[2] * y[0] - x[0] * y[2], x[0] * y[1] - x[1] * y[0]],
    m = P(...dir);
  const invert = n.reduce((sum, v, i) => sum + v * m[i], 0) < 0;
  if (d) quad4(out, slot, a, ...(invert ? [d, c, b] : [b, c, d]), color);
  else tri(out, slot, a, ...(invert ? [c, b] : [b, c]), color);
}

function foundation(out, level) {
  box(out, 'stone', -pad.half, pad.half, pad.bottom, pad.top, pad.back, pad.front, stone[0]);
  box(
    out,
    'tread',
    -pad.half - 0.019,
    pad.half + 0.018,
    pad.top - 0.108,
    pad.top + 0.008,
    pad.back - 0.018,
    pad.front + 0.019,
    stone[2],
  );
  for (let i = 0; i < stair.steps; i++) {
    const v = stair.front + ((stair.back - stair.front) * i) / stair.steps;
    const next = stair.front + ((stair.back - stair.front) * (i + 1)) / stair.steps;
    const y = stair.ground + ((stair.top - stair.ground) * (i + 1)) / stair.steps;
    box(
      out,
      'tread',
      stair.center - stair.half,
      stair.center + stair.half,
      stair.ground - 0.109,
      y,
      next - 0.012,
      v + 0.009,
      stone[(i + 3) % stone.length],
    );
  }
  if (level > 0)
    for (let i = 0; i < 12; i++) {
      const a = -pad.half + (2 * pad.half * i) / 12,
        b = -pad.half + (2 * pad.half * (i + 1)) / 12,
        v = pad.front + 0.007;
      for (const [y, h] of [
        [-0.09, 0.034],
        [0.044, 0.198],
      ])
        face(
          out,
          'tread',
          [
            [a + 0.012, y, v],
            [b - 0.017, y, v],
            [b - 0.013, h, v],
            [a + 0.011, h, v],
          ],
          stone[(i + 2) % stone.length],
          [0, 0, 1],
        );
    }
}

function gallery(out, level) {
  box(
    out,
    'timber',
    deck.left,
    deck.right,
    D - deck.thickness,
    D,
    deck.back,
    deck.front,
    deckwood,
    true,
  );
  box(
    out,
    'timber',
    deck.left - 0.027,
    deck.right + 0.026,
    D - 0.164,
    D - 0.054,
    deck.front - 0.087,
    deck.front + 0.015,
    wood[1],
    true,
  );
  for (const x of [-3.107, -1.886, -0.608, 0.771, 2.089, 3.18])
    box(out, 'post', x - 0.066, x + 0.067, pad.top + 0.008, D - 0.146, 1.411, 1.565, wood[1], true);
  if (level > 0)
    for (let i = 0; i < 23; i++) {
      const x = deck.left + i * 0.282;
      face(
        out,
        'timber',
        [
          [x, D + 0.003, deck.back],
          [x + 0.011, D + 0.003, deck.back],
          [x + 0.011, D + 0.003, deck.front - 0.025],
          [x, D + 0.003, deck.front - 0.025],
        ],
        wood[i % wood.length],
        [0, 1, 0],
      );
    }
}

function leaf(out, level, a, b, lo, hi, v, c) {
  box(out, 'board', a, b, lo, hi, v - 0.026, v + 0.027, c, true);
  if (level === 0) return;
  const strip = (l, r, y, h, t) =>
    face(
      out,
      'paint',
      [
        [l, y, v + 0.031],
        [r, y, v + 0.031],
        [r, h, v + 0.031],
        [l, h, v + 0.031],
      ],
      t,
      [0, 0, 1],
    );
  for (const x of [a + 0.014, b - 0.036]) strip(x, x + 0.022, lo + 0.011, hi - 0.015, paleTeal);
  for (const y of [lo + 0.015, lo + 0.271, hi - 0.039])
    strip(a + 0.014, b - 0.014, y, y + 0.023, paleTeal);
  const n = level === 1 ? 5 : level === 2 ? 9 : 14;
  for (let j = 1; j < n; j++) {
    const x = a + 0.033 + ((b - a - 0.066) * j) / n;
    const y = lo + 0.294 + ((hi - lo - 0.356) * j) / n;
    strip(x, x + 0.009, lo + 0.289, hi - 0.049, paleTeal);
    strip(a + 0.033, b - 0.033, y, y + 0.009, teal);
  }
}

function roomAssembly(out, level) {
  const { left, right, front, back, wallHeight } = room;
  const y = D;
  box(out, 'timber', workBay.right, right, y - 0.103, y, back, front, wood[1], true);
  box(out, 'timber', left, right, y + 1.609, y + 1.738, back, front, darkwood, true);
  box(
    out,
    'lime',
    left,
    right,
    y - 0.073,
    y + wallHeight,
    back - 0.051,
    back + 0.124,
    shadowLime,
    true,
  );
  box(
    out,
    'lime',
    workBay.right,
    right,
    y + 0.019,
    y + 1.587,
    back + 0.115,
    back + 0.129,
    inner,
    true,
  );
  box(
    out,
    'timber',
    workBay.right,
    right,
    y + 0.019,
    y + 0.096,
    back + 0.123,
    back + 0.138,
    darkwood,
    true,
  );
  box(out, 'timber', left, right, y + 1.715, y + 1.874, back - 0.058, back + 0.064, beam, true);
  box(
    out,
    'lime',
    right - 0.071,
    right + 0.052,
    y - 0.024,
    y + wallHeight,
    back,
    front,
    chalk,
    true,
  );
  box(
    out,
    'lime',
    left - 0.055,
    left + 0.059,
    pad.top + 0.01,
    y + wallHeight,
    back,
    workBay.back,
    chalk,
    true,
  );
  box(
    out,
    'lime',
    left - 0.055,
    left + 0.059,
    pad.top + workBay.height,
    y + wallHeight,
    workBay.back,
    workBay.front,
    shadowLime,
    true,
  );
  box(
    out,
    'lime',
    workBay.right - 0.037,
    workBay.right + 0.127,
    pad.top + 0.011,
    y + 1.543,
    workBay.back,
    workBay.front,
    shadowLime,
    true,
  );
  box(
    out,
    'lime',
    left + 0.096,
    workBay.right,
    pad.top + 0.014,
    pad.top + workBay.height,
    workBay.back - 0.074,
    workBay.back + 0.014,
    shadowLime,
    true,
  );
  box(
    out,
    'timber',
    left + 0.096,
    workBay.right,
    pad.top + 0.089,
    pad.top + 0.359,
    workBay.back + 0.004,
    workBay.back + 0.021,
    beam,
    true,
  );
  box(
    out,
    'timber',
    left + 0.112,
    workBay.right,
    pad.top + 0.342,
    pad.top + 0.422,
    workBay.back + 0.019,
    workBay.back + 0.041,
    darkwood,
    true,
  );
  box(out, 'tread', -2.583, -2.312, pad.top + 0.005, pad.top + 0.154, -0.331, 0.053, stone[1]);
  box(
    out,
    'board',
    workBay.right - 0.049,
    workBay.right - 0.029,
    pad.top + 0.61,
    pad.top + 1.03,
    -0.409,
    0.101,
    ivory,
    true,
  );
  box(
    out,
    'timber',
    left,
    right,
    y + 1.49,
    y + wallHeight,
    front - 0.096,
    front + 0.047,
    chalk,
    true,
  );
  box(out, 'timber', left, right, y - 0.11, y + 0.061, front - 0.065, front + 0.08, framing, true);
  for (const [a, b] of [
    [left, -2.12],
    [-1.658, opening.left],
    [opening.right, 1.257],
    [2.831, right],
  ])
    box(out, 'lime', a, b, y + 0.053, y + 1.511, front - 0.044, front + 0.044, chalk, true);
  leaf(out, level, -2.116, -1.669, y + 0.051, y + 1.508, front + 0.018, teal);
  leaf(out, level, 1.263, 2.021, y + 0.055, y + 1.512, front + 0.018, patina);
  leaf(out, level, 2.05, 2.826, y + 0.055, y + 1.512, front + 0.018, teal);
  box(
    out,
    'board',
    opening.left - 0.267,
    opening.left - 0.034,
    y + 0.052,
    y + 1.515,
    front + 0.052,
    front + 0.1,
    ivory,
    true,
  );
  box(
    out,
    'board',
    opening.right + 0.026,
    opening.right + 0.265,
    y + 0.056,
    y + 1.512,
    front + 0.051,
    front + 0.103,
    ivory,
    true,
  );
  if (level > 0) {
    const v = front + 0.108;
    for (const x of [opening.left - 0.254, opening.right + 0.031])
      for (let i = 0; i < 12; i++) {
        const y0 = y + 0.079 + i * 0.103;
        face(
          out,
          'board',
          [
            [x + 0.012, y0, v],
            [x + 0.195, y0, v],
            [x + 0.197, y0 + 0.015, v],
            [x + 0.012, y0 + 0.015, v],
          ],
          ivory,
          [0, 0, 1],
        );
      }
    const strip = (z, w, y0, y1, c) =>
      face(
        out,
        'board',
        [
          [right + 0.058, y0, z],
          [right + 0.058, y0, w],
          [right + 0.058, y1, w],
          [right + 0.058, y1, z],
        ],
        c,
        [1, 0, 0],
      );
    for (const [a, b] of [
      [-1.169, -0.735],
      [-0.704, -0.046],
      [0.0, 0.711],
    ]) {
      strip(a, b, y + 0.16, y + 1.409, a < -0.9 ? paleTeal : teal);
      for (const h of [0.388, 0.773, 1.125]) strip(a, b, y + h, y + h + 0.031, wood[1]);
    }
  }
  for (const x of [left, -2.321, opening.left, opening.right, 1.162, right]) {
    box(
      out,
      'post',
      x - 0.072,
      x + 0.073,
      pad.top + 0.008,
      y + 1.718,
      front - 0.05,
      front + 0.083,
      framing,
      true,
    );
    if (level > 0 && x !== opening.left && x !== opening.right)
      box(
        out,
        'post',
        x - 0.092,
        x + 0.092,
        y + 1.566,
        y + 1.733,
        front - 0.081,
        front + 0.107,
        beam,
        true,
      );
  }
  box(
    out,
    'post',
    left - 0.073,
    left + 0.073,
    pad.top + 0.008,
    y + 1.663,
    workBay.back - 0.127,
    workBay.back + 0.031,
    framing,
    true,
  );
  box(out, 'timber', left, right, y + 1.731, y + 1.903, front - 0.063, front + 0.201, beam, true);
}

function disc(out, slot, x, y, v, r, c, n = 8) {
  const pt = (i) => [
    x + r * Math.cos((2 * Math.PI * i) / n),
    y + r * Math.sin((2 * Math.PI * i) / n),
    v,
  ];
  for (let i = 0; i < n; i++) face(out, slot, [[x, y, v], pt(i), pt(i + 1)], c, [0, 0, 1]);
}
const glyphs = [
  [
    [
      [0.44, 0.04],
      [0.52, 0.15],
    ],
    [
      [0.09, 0.19],
      [0.9, 0.19],
    ],
    [
      [0.26, 0.23],
      [0.7, 0.42],
    ],
    [
      [0.73, 0.23],
      [0.23, 0.43],
    ],
    [
      [0.49, 0.39],
      [0.49, 0.54],
    ],
    [
      [0.18, 0.54],
      [0.77, 0.54],
    ],
    [
      [0.32, 0.52],
      [0.32, 0.91],
    ],
    [
      [0.65, 0.53],
      [0.65, 0.92],
    ],
    [
      [0.34, 0.68],
      [0.62, 0.68],
    ],
    [
      [0.35, 0.79],
      [0.62, 0.79],
    ],
  ],
  [
    [
      [0.53, 0.08],
      [0.53, 0.61],
    ],
    [
      [0.16, 0.21],
      [0.72, 0.21],
      [0.71, 0.39],
      [0.2, 0.39],
    ],
    [
      [0.08, 0.3],
      [0.89, 0.3],
    ],
    [
      [0.17, 0.5],
      [0.79, 0.5],
    ],
    [
      [0.09, 0.62],
      [0.9, 0.62],
    ],
    [
      [0.24, 0.68],
      [0.24, 0.93],
      [0.75, 0.93],
      [0.75, 0.69],
      [0.24, 0.68],
    ],
    [
      [0.26, 0.8],
      [0.73, 0.8],
    ],
  ],
  [
    [
      [0.19, 0.08],
      [0.08, 0.27],
      [0.29, 0.3],
      [0.093, 0.46],
      [0.31, 0.45],
    ],
    [
      [0.46, 0.08],
      [0.4, 0.51],
      [0.64, 0.5],
      [0.64, 0.17],
      [0.45, 0.18],
    ],
    [
      [0.42, 0.33],
      [0.62, 0.33],
    ],
    [
      [0.74, 0.11],
      [0.73, 0.25],
      [0.91, 0.31],
      [0.73, 0.453],
      [0.9, 0.45],
    ],
    [
      [0.1, 0.61],
      [0.9, 0.61],
    ],
    [
      [0.5, 0.56],
      [0.5, 0.97],
    ],
    [
      [0.5, 0.65],
      [0.25, 0.82],
      [0.11, 0.88],
    ],
    [
      [0.5, 0.65],
      [0.7, 0.83],
      [0.87, 0.89],
    ],
  ],
  [
    [
      [0.425, 0.08],
      [0.55, 0.21],
    ],
    [
      [0.12, 0.27],
      [0.91, 0.27],
    ],
    [
      [0.37, 0.345],
      [0.33, 0.69],
      [0.204, 0.93],
    ],
    [
      [0.64, 0.35],
      [0.63, 0.85],
      [0.54, 0.94],
    ],
    [
      [0.18, 0.45],
      [0.08, 0.71],
    ],
    [
      [0.79, 0.44],
      [0.93, 0.71],
    ],
  ],
];
function plaque(out, level) {
  const y = D + 1.512,
    v = 1.374;
  box(out, 'timber', -0.792, 0.672, y, y + 0.343, v - 0.074, v + 0.005, darkwood, true);
  box(out, 'paint', -0.768, 0.649, y + 0.022, y + 0.323, v + 0.004, v + 0.016, dark, true);
  if (level === 0) return;
  for (const [i, glyph] of glyphs.entries())
    for (const stroke of glyph)
      for (const [j, [x, h]] of stroke.slice(0, -1).entries()) {
        const [xx, hh] = stroke[j + 1],
          u = -0.707 + i * 0.327;
        const a = [u + x * 0.28, y + 0.307 - h * 0.263, v + 0.019],
          b = [u + xx * 0.28, y + 0.307 - hh * 0.263, v + 0.019];
        const dx = b[0] - a[0],
          dy = b[1] - a[1],
          w = 0.0095 / Math.hypot(dx, dy),
          p = [-dy * w, dx * w];
        face(
          out,
          'paint',
          [
            [a[0] + p[0], a[1] + p[1], a[2]],
            [b[0] + p[0], b[1] + p[1], b[2]],
            [b[0] - p[0], b[1] - p[1], b[2]],
            [a[0] - p[0], a[1] - p[1], a[2]],
          ],
          letter,
          [0, 0, 1],
        );
      }
}

function roofGeometry(out, level) {
  const { length, depth, eaves, ridge, endLift } = roof;
  const T = (u, t, s, h = 0) => [
    u * (length - 0.021 * t),
    D +
      eaves +
      (ridge - eaves) * t * (0.445 + 0.555 * t) +
      endLift * Math.pow(Math.abs(u), 4) * (1 - 0.48 * t) +
      h,
    s * depth * (1 - t),
  ];
  const us =
    level === 0 ? [-1, -0.63, 0, 0.63, 1] : [-1, -0.855, -0.627, -0.326, 0, 0.326, 0.627, 0.855, 1];
  const ts = level === 0 ? [0, 0.49, 1] : [0, 0.128, 0.287, 0.493, 0.693, 0.841, 1];
  for (const s of [-1, 1]) {
    for (const [j, t] of ts.slice(0, -1).entries())
      for (const [i, u] of us.slice(0, -1).entries()) {
        const v = ts[j + 1],
          w = us[i + 1];
        face(
          out,
          'tile',
          [T(u, t, s), T(w, t, s), T(w, v, s), T(u, v, s)],
          slate[(i + j) % slate.length],
          [0, 1, 0],
        );
      }
    for (const [i, a] of us.slice(0, -1).entries()) {
      const b = us[i + 1],
        p = T(a, 0, s, -0.185),
        q = T(b, 0, s, -0.185);
      face(
        out,
        'tile',
        [T(a, 0, s), T(b, 0, s), T(b, 0, s, -0.064), T(a, 0, s, -0.064)],
        slate[1],
        [0, 0, s],
      );
      face(out, 'timber', [T(a, 0, s, -0.064), T(b, 0, s, -0.064), q, p], fascia, [0, 0, s]);
      face(
        out,
        'timber',
        [
          p,
          q,
          [q[0] * 0.839, D + 1.788, s > 0 ? room.front : room.back],
          [p[0] * 0.839, D + 1.788, s > 0 ? room.front : room.back],
        ],
        shadowLime,
        [0, -1, 0],
      );
      face(
        out,
        'tile',
        [T(a, 0.945, s, -0.014), T(b, 0.945, s, -0.014), T(b, 1, s, 0.116), T(a, 1, s, 0.116)],
        slate[(i + 2) % slate.length],
        [0, 1, 0],
      );
    }
    const count = level === 0 ? 0 : level === 1 ? 18 : level === 2 ? 34 : 42;
    const seg = level === 1 ? [0, 0.33, 0.66, 1] : ts;
    for (let j = 0; j < count; j++) {
      const u = -0.984 + (1.968 * (j + 0.5)) / count,
        w = level === 1 ? 0.026 : 0.015;
      for (const [i, t] of seg.slice(0, -1).entries()) {
        const v = seg[i + 1];
        face(
          out,
          'tile',
          [T(u - w, t, s, 0.005), T(u, t, s, 0.038), T(u, v, s, 0.038), T(u - w, v, s, 0.005)],
          slate[(j + 2) % slate.length],
          [0, 1, 0],
        );
        face(
          out,
          'tile',
          [T(u, t, s, 0.038), T(u + w, t, s, 0.005), T(u + w, v, s, 0.005), T(u, v, s, 0.038)],
          slate[j % slate.length],
          [0, 1, 0],
        );
      }
      const [x, y, v] = T(u, 0, s),
        sides = level === 1 ? 5 : 9;
      const pt = (i, r, h, z) => [
        x + r * Math.cos((2 * Math.PI * i) / sides),
        y + h + r * Math.sin((2 * Math.PI * i) / sides),
        z,
      ];
      for (let i = 0; i < sides; i++)
        face(
          out,
          'tile',
          [
            [x, y - 0.023, v + s * 0.005],
            pt(i, 0.069, -0.023, v + s * 0.005),
            pt(i + 1, 0.069, -0.023, v + s * 0.005),
          ],
          tileEnd,
          [0, 0, s],
        );
      if (level > 1 && s > 0 && j % 2 === 0) {
        const h = y - 0.133,
          z = v + 0.007;
        disc(out, 'paint', x, h, z, 0.043, beam);
        disc(out, 'paint', x, h, z + 0.002, 0.031, mint, 8);
        for (let i = 0; i < 4; i++) {
          const theta = (2 * Math.PI * i) / 4;
          disc(
            out,
            'paint',
            x + 0.017 * Math.cos(theta),
            h + 0.017 * Math.sin(theta),
            z + 0.003,
            0.006,
            ivory,
            5,
          );
        }
        face(
          out,
          'timber',
          [
            [x - 0.043, y - 0.208, v - 0.013],
            [x + 0.043, y - 0.208, v - 0.013],
            [x * 0.839 + 0.037, D + 1.747, room.front],
            [x * 0.839 - 0.037, D + 1.747, room.front],
          ],
          beam,
          [0, -1, 0],
        );
      }
    }
  }
  for (const s of [-1, 1]) {
    const n = level === 0 ? 6 : 13;
    for (let j = 0; j < n; j++) {
      const a = -1 + (2 * j) / n,
        b = -1 + (2 * (j + 1)) / n;
      const E = (q, h) => T(s, 1 - Math.abs(q), q < 0 ? -1 : 1, h);
      const p = E(a, -0.061),
        q = E(b, -0.061);
      face(out, 'tile', [p, q, E(b, -0.004), E(a, -0.004)], slate[j % slate.length], [s, 0, 0]);
      face(
        out,
        'board',
        [p, q, [q[0], D + 1.718, q[2] * 0.772], [p[0], D + 1.718, p[2] * 0.772]],
        wood[j % wood.length],
        [s, 0, 0],
      );
    }
  }
}

function build(out, level) {
  foundation(out, level);
  gallery(out, level);
  roomAssembly(out, level);
  plaque(out, level);
  roofGeometry(out, level);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
