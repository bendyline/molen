import {
  fbox,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  post: { slot: 'trim', graph: 'wood_vertical', roughness: 0.95 },
  board: { slot: 'door', graph: 'wood_vertical', roughness: 0.96 },
  timber: { slot: 'trim', graph: 'wood_plain', roughness: 0.97 },
  lime: { slot: 'wall', graph: 'plaster_lime', roughness: 0.97 },
  stone: { slot: 'foundation', graph: 'stone_drywall', roughness: 0.97 },
  tread: { slot: 'trim', graph: 'stone_granite', roughness: 0.98 },
  tile: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.96 },
  paint: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.94 },
};
const slate = ['5a697a', '687789', '657784', '718391', '5c6e80', '788391'].map(rgb);
const stone = ['afab9f', 'bdb9ab', 'c6c2b6', 'aca89d', 'b9b5a3'].map(rgb);
const red = rgb('9c4738'),
  shadedRed = rgb('73352c'),
  lightRed = rgb('ad594a'),
  blush = rgb('bc7060');
const warm = rgb('665046'),
  beam = rgb('416a61'),
  topGreen = rgb('3b665b'),
  teal = rgb('427169');
const lattice = rgb('5d8b80'),
  shade = rgb('263a32'),
  pale = rgb('e0d8c4'),
  gold = rgb('c59862');
const roofEnd = rgb('9ca7ae'),
  black = rgb('242922'),
  light = rgb('f0e1c7');
const {
  axis,
  front,
  shape: { pad, deck, room, roof, activeDoor, stair },
} = site;
const P = (u, y, v) => [u * axis[0] + v * front[0], y, u * axis[1] + v * front[1]];
const F = { P };
const D = deck.top;
const box = (out, slot, a, b, y, h, v, w, color, bottom = false) =>
  fbox(out, slot, F, a, b, y, h, v, w, color, { bottom });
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

function foundations(out, level) {
  box(out, 'stone', -pad.half, pad.half, pad.bottom, pad.top, pad.back, pad.front, stone[0]);
  box(
    out,
    'tread',
    -pad.half - 0.014,
    pad.half + 0.014,
    pad.top - 0.107,
    pad.top + 0.008,
    pad.back - 0.014,
    pad.front + 0.014,
    stone[2],
  );
  for (const x of [-2.191, 0.144, 2.312])
    box(
      out,
      'tread',
      x - 0.467,
      x + 0.467,
      pad.top + 0.008,
      pad.top + 0.164,
      1.765,
      2.087,
      stone[1],
    );
  if (level > 0)
    for (let i = 0; i < 12; i++) {
      const a = -pad.half + (pad.half * 2 * i) / 12,
        b = -pad.half + (pad.half * 2 * (i + 1)) / 12;
      for (const [y, h] of [
        [-0.26, -0.084],
        [-0.078, 0.08],
      ])
        face(
          out,
          'tread',
          [
            [a + 0.009, y, pad.front + 0.006],
            [b - 0.008, y, pad.front + 0.006],
            [b - 0.011, h, pad.front + 0.006],
            [a + 0.01, h, pad.front + 0.006],
          ],
          stone[i % stone.length],
          [0, 0, 1],
        );
      const w = pad.front - 0.013;
      face(
        out,
        'tread',
        [
          [a + 0.018, pad.top + 0.011, w],
          [b - 0.019, pad.top + 0.011, w],
          [b - 0.019, pad.top + 0.011, 1.837],
          [a + 0.018, pad.top + 0.011, 1.837],
        ],
        stone[(i + 2) % stone.length],
        [0, 1, 0],
      );
    }
  for (let i = 0; i < stair.steps; i++) {
    const v = stair.front + ((stair.back - stair.front) * i) / stair.steps;
    const next = stair.front + ((stair.back - stair.front) * (i + 1)) / stair.steps;
    const y = stair.ground + ((stair.top - stair.ground) * (i + 1)) / stair.steps;
    box(
      out,
      'tread',
      stair.center - stair.half,
      stair.center + stair.half,
      stair.ground - 0.116,
      y,
      next - 0.014,
      v + 0.012,
      stone[(i + 2) % stone.length],
    );
  }
}

function shutter(out, level, a, b, lower, upper, v) {
  box(out, 'board', a, b, D + lower, D + upper, v - 0.033, v + 0.029, teal, true);
  if (level === 0) return;
  const strip = (x, y, w, h, c) =>
    face(
      out,
      'paint',
      [
        [x, D + y, v + 0.035],
        [x + w, D + y, v + 0.035],
        [x + w, D + y + h, v + 0.035],
        [x, D + y + h, v + 0.035],
      ],
      c,
      [0, 0, 1],
    );
  for (const [u, w] of [
    [a + 0.014, 0.031],
    [b - 0.048, 0.03],
  ])
    strip(u, lower + 0.016, w, upper - lower - 0.03, lattice);
  for (const y of [lower + 0.021, lower + 0.265, upper - 0.041])
    strip(a + 0.016, y, b - a - 0.032, 0.026, lattice);
  const count = level === 1 ? 7 : level === 2 ? 11 : 16;
  for (let i = 1; i < count; i++) {
    const x = a + 0.048 + ((b - a - 0.095) * i) / count;
    strip(x, lower + 0.29, level === 1 ? 0.012 : 0.008, upper - lower - 0.34, lattice);
    const y = lower + 0.306 + ((upper - lower - 0.37) * i) / count;
    strip(a + 0.05, y, b - a - 0.096, level === 1 ? 0.01 : 0.007, shade);
  }
}

function rooms(out, level) {
  const { half, front, back, wallHeight } = room,
    y = D;
  box(
    out,
    'timber',
    -deck.half,
    deck.half,
    D - deck.thickness,
    D,
    deck.back,
    deck.front,
    lightRed,
    true,
  );
  box(out, 'timber', -half, half, D - 0.051, D, back, front, warm, true);
  const ends = [-half, -2.634, -1.696, -0.28, 0.727, 1.614, 2.626, half];
  const [a, b] = [activeDoor.center - activeDoor.half, activeDoor.center + activeDoor.half];
  const hinge = b - activeDoor.openLeft;
  const panel = (l, r) =>
    box(out, 'board', l, r, D + 0.039, D + wallHeight, front - 0.148, front, blush);
  for (const [i, l] of ends.slice(0, -1).entries()) if (i % 2 === 0) panel(l, ends[i + 1]);
  box(out, 'board', -0.282, 0.729, D + 1.527, D + wallHeight, front - 0.147, front, blush);
  for (const [l, r] of [
    [-2.635, -1.697],
    [1.613, 2.627],
  ]) {
    const j = (l + r) / 2;
    shutter(out, level, l, j - 0.013, 0.086, 1.523, front + 0.008);
    shutter(out, level, j + 0.013, r, 0.086, 1.523, front + 0.008);
  }
  shutter(out, level, a, hinge, 0.087, 1.522, front + 0.011);
  box(
    out,
    'board',
    b - 0.055,
    b + 0.004,
    D + 0.086,
    D + 1.522,
    front - 0.524,
    front - 0.002,
    teal,
    true,
  );
  box(out, 'board', -half, half, D + 0.011, D + 2.233, back - 0.052, back + 0.086, lightRed, true);
  box(out, 'timber', -half, half, D + 1.836, D + 1.892, back, front, shadedRed, true);
  box(
    out,
    'board',
    -half,
    half,
    D + 1.87,
    D + 2.236,
    front - 0.063,
    front + 0.006,
    shadedRed,
    true,
  );
  for (const s of [-1, 1]) {
    const x = s * half;
    box(out, 'board', x - 0.057, x + 0.055, D + 0.009, D + 2.229, back, front, blush, true);
    box(out, 'lime', x - 0.061, x + 0.063, pad.top + 0.008, D - 0.003, back, front, pale, true);
    if (level > 0) {
      const side = (yy, hh, v, w, c) =>
        face(
          out,
          'paint',
          [
            [x + s * 0.017 + s * 0.059, D + yy, v],
            [x + s * 0.076, D + yy, w],
            [x + s * 0.076, D + hh, w],
            [x + s * 0.076, D + hh, v],
          ],
          c,
          [s, 0, 0],
        );
      side(0.159, 1.439, -0.753, 0.221, teal);
      for (let i = 0; i < 20; i++) {
        const v = -0.706 + i * 0.044;
        side(0.2, 1.392, v, v + 0.01, i % 4 ? lattice : shade);
      }
      for (const h of [0.216, 0.634, 1.02, 1.386]) side(h, h + 0.016, -0.721, 0.191, lattice);
    }
  }
  for (const x of [-half, -2.634, -1.696, -0.28, 0.727, 1.614, 2.626, half]) {
    box(
      out,
      'timber',
      x - 0.029,
      x + 0.029,
      D + 0.005,
      D + wallHeight + 0.025,
      front - 0.021,
      front + 0.039,
      red,
    );
  }
  if (level > 0) {
    for (const [i, l] of ends.slice(0, -1).entries())
      if (i % 2 === 0)
        for (const h of [0.316, 1.053]) {
          const x = l + 0.093,
            w = ends[i + 1] - 0.094,
            v = front + 0.003;
          face(
            out,
            'paint',
            [
              [x, y + h, v],
              [w, y + h, v],
              [w, y + h + 0.444, v],
              [x, y + h + 0.444, v],
            ],
            shadedRed,
            [0, 0, 1],
          );
          face(
            out,
            'paint',
            [
              [x + 0.016, y + h + 0.017, v + 0.004],
              [w - 0.016, y + h + 0.017, v + 0.004],
              [w - 0.016, y + h + 0.426, v + 0.004],
              [x + 0.016, y + h + 0.426, v + 0.004],
            ],
            gold,
            [0, 0, 1],
          );
          face(
            out,
            'paint',
            [
              [x + 0.029, y + h + 0.03, v + 0.006],
              [w - 0.029, y + h + 0.03, v + 0.006],
              [w - 0.029, y + h + 0.412, v + 0.006],
              [x + 0.029, y + h + 0.412, v + 0.006],
            ],
            blush,
            [0, 0, 1],
          );
        }
    for (let i = 0; i < 24; i++) {
      const x = -deck.half + 0.03 + i * 0.276;
      face(
        out,
        'timber',
        [
          [x, D + 0.003, 0.693],
          [x + 0.012, D + 0.003, 0.693],
          [x + 0.012, D + 0.003, deck.front - 0.028],
          [x, D + 0.003, deck.front - 0.028],
        ],
        warm,
        [0, 1, 0],
      );
    }
  }
}

function disc(out, slot, x, y, v, r, color, n = 9) {
  const edge = (i) => [
    x + r * Math.cos((2 * Math.PI * i) / n),
    y + r * Math.sin((2 * Math.PI * i) / n),
    v,
  ];
  for (let i = 0; i < n; i++) face(out, slot, [[x, y, v], edge(i), edge(i + 1)], color, [0, 0, 1]);
}
function frame(out, level) {
  for (const x of [-3.275, -1.092, 1.097, 3.287]) {
    box(out, 'post', x - 0.101, x + 0.101, pad.top + 0.008, D + 2.134, 1.572, 1.778, red, true);
    box(out, 'timber', x - 0.181, x + 0.18, D + 1.947, D + 2.129, 1.527, 1.825, beam, true);
    if (level > 0) {
      const y = D + 2.119;
      disc(out, 'paint', x, y, 1.86, 0.077, gold, 10);
      disc(out, 'paint', x - 0.012, y + 0.004, 1.861, 0.055, shadedRed, 10);
      disc(out, 'paint', x + 0.014, y - 0.006, 1.862, 0.031, lattice, 8);
    }
  }
  box(out, 'timber', -3.493, 3.493, D + 2.127, D + 2.327, 1.499, 1.846, beam, true);
  box(out, 'timber', -3.477, 3.477, D + 2.096, D + 2.151, 1.491, 1.865, shadedRed, true);
  box(out, 'timber', -3.519, 3.519, D + 1.782, D + 1.96, 0.625, 0.855, topGreen, true);
  if (level > 0) box(out, 'paint', -3.437, 3.437, D + 2.154, D + 2.17, 1.84, 1.854, gold, true);
}

const glyphs = [
  [
    [
      [0.02, 0.43],
      [0.36, 0.43],
    ],
    [
      [0.135, 0.24],
      [0.31, 0.24],
    ],
    [
      [0.08, 0.51],
      [0.3, 0.51],
    ],
    [
      [0.08, 0.62],
      [0.3, 0.62],
    ],
    [
      [0.08, 0.75],
      [0.3, 0.75],
      [0.3, 0.92],
      [0.08, 0.91],
      [0.08, 0.75],
    ],
    [
      [0.5, 0.1],
      [0.51, 0.88],
    ],
    [
      [0.4, 0.21],
      [0.94, 0.21],
    ],
    [
      [0.61, 0.12],
      [0.78, 0.27],
    ],
    [
      [0.43, 0.38],
      [0.85, 0.38],
      [0.82, 0.61],
      [0.49, 0.59],
      [0.43, 0.38],
    ],
    [
      [0.5, 0.46],
      [0.83, 0.46],
    ],
    [
      [0.61, 0.68],
      [0.6, 0.93],
      [0.51, 0.91],
    ],
    [
      [0.38, 0.72],
      [0.9, 0.72],
    ],
  ],
  [
    [
      [0.11, 0.12],
      [0.24, 0.25],
    ],
    [
      [0.46, 0.07],
      [0.46, 0.51],
    ],
    [
      [0.8, 0.11],
      [0.69, 0.27],
    ],
    [
      [0.19, 0.32],
      [0.78, 0.32],
    ],
    [
      [0.15, 0.48],
      [0.83, 0.48],
    ],
    [
      [0.3, 0.54],
      [0.32, 0.94],
    ],
    [
      [0.66, 0.55],
      [0.66, 0.94],
    ],
    [
      [0.07, 0.66],
      [0.88, 0.66],
    ],
    [
      [0.16, 0.82],
      [0.82, 0.82],
    ],
  ],
  [
    [
      [0.09, 0.04],
      [0.34, 0.17],
      [0.12, 0.35],
      [0.37, 0.35],
      [0.12, 0.55],
      [0.38, 0.44],
    ],
    [
      [0.22, 0.62],
      [0.16, 0.88],
    ],
    [
      [0.34, 0.61],
      [0.42, 0.82],
    ],
    [
      [0.61, 0.16],
      [0.49, 0.41],
    ],
    [
      [0.59, 0.29],
      [0.9, 0.29],
      [0.88, 0.91],
      [0.72, 0.89],
    ],
    [
      [0.57, 0.53],
      [0.72, 0.63],
    ],
  ],
];
function plaque(out, level) {
  const v = 1.882,
    y = D + 1.828;
  box(out, 'timber', -0.532, 0.532, y, y + 0.307, v - 0.057, v + 0.006, shadedRed, true);
  box(out, 'paint', -0.51, 0.51, y + 0.015, y + 0.291, v + 0.005, v + 0.015, black, true);
  if (level === 0) return;
  for (const [i, glyph] of [glyphs[1], glyphs[2], glyphs[0]].entries())
    for (const stroke of glyph)
      for (const [j, [x, h]] of stroke.slice(0, -1).entries()) {
        const [xx, hh] = stroke[j + 1],
          u = -0.465 + i * 0.321;
        const a = [u + x * 0.284, y + 0.279 - h * 0.252, v + 0.021],
          b = [u + xx * 0.284, y + 0.279 - hh * 0.252, v + 0.021];
        const dx = b[0] - a[0],
          dy = b[1] - a[1],
          r = 0.01 / Math.hypot(dx, dy),
          p = [-dy * r, dx * r];
        face(
          out,
          'paint',
          [
            [a[0] + p[0], a[1] + p[1], a[2]],
            [b[0] + p[0], b[1] + p[1], b[2]],
            [b[0] - p[0], b[1] - p[1], b[2]],
            [a[0] - p[0], a[1] - p[1], a[2]],
          ],
          light,
          [0, 0, 1],
        );
      }
}

function roofGeometry(out, level) {
  const { length, depth, eaves, ridge, endLift } = roof;
  const T = (u, t, s, h = 0) => [
    u * (length - 0.026 * t),
    D +
      eaves +
      (ridge - eaves) * t * (0.453 + 0.547 * t) +
      endLift * Math.pow(Math.abs(u), 4) * (1 - 0.57 * t) +
      h,
    s * depth * (1 - t),
  ];
  const us =
    level === 0 ? [-1, -0.64, 0, 0.64, 1] : [-1, -0.85, -0.62, -0.34, 0, 0.34, 0.62, 0.85, 1];
  const ts = level === 0 ? [0, 0.5, 1] : [0, 0.138, 0.307, 0.498, 0.701, 0.849, 1];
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
        p = T(a, 0, s, -0.233),
        q = T(b, 0, s, -0.233);
      face(
        out,
        'tile',
        [T(a, 0, s), T(b, 0, s), T(b, 0, s, -0.071), T(a, 0, s, -0.071)],
        slate[1],
        [0, 0, s],
      );
      face(out, 'timber', [T(a, 0, s, -0.071), T(b, 0, s, -0.071), q, p], beam, [0, 0, s]);
      face(
        out,
        'timber',
        [
          p,
          q,
          [q[0] * 0.896, D + 2.232, s > 0 ? 1.84 : room.back],
          [p[0] * 0.896, D + 2.232, s > 0 ? 1.84 : room.back],
        ],
        shadedRed,
        [0, -1, 0],
      );
      if (s > 0)
        face(
          out,
          'timber',
          [
            [p[0] * 0.896, D + 2.232, 1.84],
            [q[0] * 0.896, D + 2.232, 1.84],
            [q[0] * 0.86, D + 2.237, room.front],
            [p[0] * 0.86, D + 2.237, room.front],
          ],
          shadedRed,
          [0, -1, 0],
        );
      face(
        out,
        'tile',
        [T(a, 0.94, s, -0.016), T(b, 0.94, s, -0.016), T(b, 1, s, 0.126), T(a, 1, s, 0.126)],
        slate[(i + 2) % slate.length],
        [0, 1, 0],
      );
    }
    const count = level === 0 ? 0 : level === 1 ? 18 : level === 2 ? 35 : 43;
    const seg = level === 1 ? [0, 0.337, 0.661, 1] : ts;
    for (let j = 0; j < count; j++) {
      const u = -0.985 + (1.97 * (j + 0.5)) / count,
        w = level === 1 ? 0.025 : 0.015;
      for (const [i, t] of seg.slice(0, -1).entries()) {
        const v = seg[i + 1];
        face(
          out,
          'tile',
          [T(u - w, t, s, 0.005), T(u, t, s, 0.037), T(u, v, s, 0.037), T(u - w, v, s, 0.005)],
          slate[(j + 2) % slate.length],
          [0, 1, 0],
        );
        face(
          out,
          'tile',
          [T(u, t, s, 0.037), T(u + w, t, s, 0.005), T(u + w, v, s, 0.005), T(u, v, s, 0.037)],
          slate[j % slate.length],
          [0, 1, 0],
        );
      }
      const [x, y, v] = T(u, 0, s),
        sides = level === 1 ? 5 : 9;
      const point = (i, r, h, z) => [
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
            point(i, 0.074, -0.023, v + s * 0.005),
            point(i + 1, 0.074, -0.023, v + s * 0.005),
          ],
          roofEnd,
          [0, 0, s],
        );
      if (level > 1 && s > 0 && j % 2 === 0) {
        const h = y - 0.166,
          z = v + 0.006;
        disc(out, 'paint', x, h, z, 0.05, gold);
        disc(out, 'paint', x, h, z + 0.002, 0.02, red, 7);
        for (let i = 0; i < 5; i++) {
          const theta = (2 * Math.PI * i) / 5;
          disc(
            out,
            'paint',
            x + 0.028 * Math.cos(theta),
            h + 0.028 * Math.sin(theta),
            z + 0.003,
            0.009,
            light,
            5,
          );
        }
      }
    }
  }
  for (const s of [-1, 1]) {
    const strip = level === 0 ? 6 : 12;
    for (let i = 0; i < strip; i++) {
      const a = -1 + (2 * i) / strip,
        b = -1 + (2 * (i + 1)) / strip;
      const edge = (q, h) => T(s, 1 - Math.abs(q), q < 0 ? -1 : 1, h);
      const p = edge(a, -0.079),
        q = edge(b, -0.079);
      face(out, 'tile', [p, q, edge(b, -0.004), edge(a, -0.004)], slate[i % slate.length], [
        s,
        0,
        0,
      ]);
      face(
        out,
        'board',
        [p, q, [q[0], D + 2.153, q[2] * 0.808], [p[0], D + 2.153, p[2] * 0.808]],
        i % 3 ? red : lightRed,
        [s, 0, 0],
      );
    }
  }
}

function build(out, level) {
  foundations(out, level);
  rooms(out, level);
  frame(out, level);
  plaque(out, level);
  roofGeometry(out, level);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
