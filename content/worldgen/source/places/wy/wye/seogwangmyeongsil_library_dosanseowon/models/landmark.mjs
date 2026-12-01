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
  timber: { slot: 'trim', graph: 'wood_plain', roughness: 0.97 },
  lime: { slot: 'wall', graph: 'plaster_lime', roughness: 0.98 },
  stone: { slot: 'foundation', graph: 'stone_drywall', roughness: 0.98 },
  tread: { slot: 'trim', graph: 'stone_granite', roughness: 0.98 },
  tile: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.96 },
  paint: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.95 },
};
const deckWood = ['88564a', '885a50', '947268', '74483d', '9c7668'].map(rgb);
const postWood = ['895a4e', '9a6b5e', '794f46', '946b5c', '7c5649', 'b09a88', 'a18372'].map(rgb);
const stone = ['aaa59a', 'a7a399', 'aca89f', '9b978d', 'afaba1'].map(rgb);
const tile = ['59666e', '626f7b', '748089', '62727c', '707e88', '56616a'].map(rgb);
const end = ['a7adb3', 'b8bcb8', '8d9799', '9da4ad'].map(rgb);
const fadedRed = rgb('976454'),
  darkRed = rgb('714439'),
  eaveRed = rgb('894e3b');
const lime = rgb('e2dcd0'),
  cream = rgb('dfcaa2');
const celadon = rgb('798b78'),
  paleCeladon = rgb('9aa48b'),
  sage = rgb('536456');
const shutters = rgb('8f9f7a'),
  olives = rgb('a3a27d');
const darkTeal = rgb('53665c'),
  dark = rgb('272b26'),
  brushed = rgb('a09479');
const {
  axis,
  front,
  shape: { deck, room, roof, apron, apronU, apronV, apronRows, piers },
} = site;
const D = deck.top;
const P = (u, y, v) => [u * axis[0] + v * front[0], y, u * axis[1] + v * front[1]];
const F = { P };
const box = (out, slot, a, b, y, h, v, w, color, bottom = false) =>
  fbox(out, slot, F, a, b, y, h, v, w, color, { bottom });
function face(out, slot, coords, color, direction) {
  const [a, b, c, d] = coords.map((row) => P(...row));
  const x = b.map((n, i) => n - a[i]),
    y = c.map((n, i) => n - a[i]);
  const n = [x[1] * y[2] - x[2] * y[1], x[2] * y[0] - x[0] * y[2], x[0] * y[1] - x[1] * y[0]];
  const m = P(...direction);
  const invert = n.reduce((sum, v, i) => sum + v * m[i], 0) < 0;
  if (d) quad4(out, slot, a, ...(invert ? [d, c, b] : [b, c, d]), color);
  else tri(out, slot, a, ...(invert ? [c, b] : [b, c]), color);
}

function apronAndPiers(out, level) {
  const vertex = (i, j, drop = 0) => [apronU[i], apronRows[j][i] - drop, apronV[j]];
  const columns = level === 0 ? [0, 2, 4, 7] : apronU.map((_, i) => i);
  const rows = level === 0 ? [0, 2, 4] : apronV.map((_, i) => i);
  for (const [index, j] of rows.slice(0, -1).entries())
    for (const [column, i] of columns.slice(0, -1).entries()) {
      const l = rows[index + 1],
        k = columns[column + 1],
        corners = [vertex(i, j), vertex(k, j), vertex(k, l), vertex(i, l)];
      face(out, 'tread', corners, stone[(i + 3 * j) % stone.length], [0, 1, 0]);
    }
  const perimeter = [];
  for (const [index, i] of columns.slice(0, -1).entries())
    perimeter.push(
      [i, 0, columns[index + 1], 0, 0, -1],
      [i, apronV.length - 1, columns[index + 1], apronV.length - 1, 0, 1],
    );
  for (const [index, j] of rows.slice(0, -1).entries())
    perimeter.push(
      [0, j, 0, rows[index + 1], -1, 0],
      [apronU.length - 1, j, apronU.length - 1, rows[index + 1], 1, 0],
    );
  for (const [i, j, k, l, x, z] of perimeter)
    face(
      out,
      'stone',
      [vertex(i, j), vertex(k, l), vertex(k, l, apron.skirt), vertex(i, j, apron.skirt)],
      stone[(i + j + 2) % stone.length],
      [x, 0, z],
    );
  for (const [index, { u, v, top, grade }] of piers.entries()) {
    const sides = level === 0 ? 5 : level === 1 ? 8 : level === 2 ? 12 : 16;
    const ring = (k, r, h, worn = false) => {
      const a = (2 * Math.PI * k) / sides,
        t = worn ? 0.93 + 0.12 * Math.sin(5 * a + index) : 1;
      return [u + r * t * Math.cos(a), h, v + r * t * Math.sin(a)];
    };
    for (let i = 0; i < sides; i++) {
      const a = (2 * Math.PI * (i + 0.5)) / sides,
        normal = [Math.cos(a), 0, Math.sin(a)];
      const r = index % 4 === 2 ? 0.171 : 0.182;
      const low = ring(i, r, top - 0.014, true),
        next = ring(i + 1, r, top - 0.014, true);
      const mid = ring(i, r * 0.97, top + 0.28, true),
        midNext = ring(i + 1, r * 0.97, top + 0.28, true);
      const high = ring(i, r * 0.82, D - deck.thickness + 0.029, true),
        highNext = ring(i + 1, r * 0.82, D - deck.thickness + 0.029, true);
      face(
        out,
        'stone',
        [
          ring(i, 0.238, grade + 0.04, true),
          ring(i + 1, 0.238, grade + 0.04, true),
          ring(i + 1, 0.193, top, true),
          ring(i, 0.193, top, true),
        ],
        stone[(index + i) % stone.length],
        normal,
      );
      face(
        out,
        'tread',
        [ring(i, 0.193, top, true), ring(i + 1, 0.193, top, true), [u, top, v]],
        stone[1],
        [0, 1, 0],
      );
      if (level > 1) {
        face(
          out,
          'post',
          [low, next, midNext, mid],
          postWood[(i + 2 * index + 4) % postWood.length],
          normal,
        );
        face(out, 'post', [mid, midNext, highNext, high], postWood[(i + index) % 5], normal);
      } else face(out, 'post', [low, next, highNext, high], postWood[(i + index) % 5], normal);
    }
    if (level > 1)
      box(
        out,
        'timber',
        u - 0.133,
        u + 0.128,
        D - 0.286,
        D - 0.163,
        v - 0.211,
        v + 0.212,
        darkRed,
        true,
      );
  }
}

function gallery(out, level) {
  box(
    out,
    'timber',
    -deck.half,
    deck.half,
    D - deck.thickness,
    D,
    -deck.depth,
    deck.depth,
    deckWood[3],
    true,
  );
  if (level > 0) {
    for (let i = 0; i < 15; i++) {
      const x = -deck.half + 0.022 + i * 0.35;
      box(
        out,
        'timber',
        x,
        x + 0.027,
        D - 0.258,
        D - 0.174,
        -deck.depth + 0.085,
        deck.depth - 0.047,
        deckWood[i % deckWood.length],
        true,
      );
      face(
        out,
        'timber',
        [
          [x, D + 0.003, -deck.depth + 0.035],
          [x + 0.015, D + 0.003, -deck.depth + 0.035],
          [x + 0.015, D + 0.003, deck.depth - 0.035],
          [x, D + 0.003, deck.depth - 0.035],
        ],
        deckWood[0],
        [0, 1, 0],
      );
    }
  }
  for (const s of [-1, 1]) {
    const long = deck.half - 0.043,
      short = deck.depth - 0.034;
    box(
      out,
      'timber',
      -long,
      long,
      D + 0.448,
      D + 0.499,
      s * short - 0.039,
      s * short + 0.039,
      fadedRed,
      true,
    );
    box(
      out,
      'timber',
      s * long - 0.039,
      s * long + 0.039,
      D + 0.448,
      D + 0.499,
      -short,
      short,
      fadedRed,
      true,
    );
    box(
      out,
      'timber',
      -long,
      long,
      D + 0.018,
      D + 0.101,
      s * short - 0.051,
      s * short + 0.051,
      darkTeal,
      true,
    );
    box(
      out,
      'timber',
      s * long - 0.051,
      s * long + 0.051,
      D + 0.018,
      D + 0.101,
      -short,
      short,
      darkTeal,
      true,
    );
    for (const isLong of [true, false]) {
      const half = isLong ? long : short,
        edge = (isLong ? short : long) * s;
      const count = isLong ? (level === 0 ? 5 : 9) : level === 0 ? 3 : 7;
      for (let k = 0; k < count; k++) {
        const a = -half + (2 * half * (k + 0.5)) / count;
        const path =
          level < 2
            ? [
                [D - 0.064, 0],
                [D + 0.245, s * 0.113],
                [D + 0.477, 0],
              ]
            : [
                [D - 0.096, -s * 0.019],
                [D + 0.045, s * 0.043],
                [D + 0.168, s * 0.102],
                [D + 0.269, s * 0.116],
                [D + 0.375, s * 0.06],
                [D + 0.476, 0],
              ];
        const b = (dx, [y, d]) => (isLong ? [a + dx, y, edge + d] : [edge + d, y, a + dx]);
        for (const [i, p] of path.slice(0, -1).entries()) {
          const q = path[i + 1],
            v = level > 1 ? 0.027 : 0.023,
            w = level > 1 ? 0.009 : 0;
          const coords = [b(-v, p), b(v, p), b(v, q), b(-v, q)];
          face(
            out,
            'board',
            coords,
            deckWood[(k + i) % deckWood.length],
            isLong ? [0, 0, s] : [s, 0, 0],
          );
          if (level > 0)
            for (const t of [-1, 1])
              face(
                out,
                'board',
                [
                  b(t * v, p),
                  b(t * v, q),
                  b(t * (v - w), [q[0], q[1] - s * 0.038]),
                  b(t * (v - w), [p[0], p[1] - s * 0.038]),
                ],
                darkRed,
                isLong ? [t, 0, 0] : [0, 0, t],
              );
        }
      }
    }
  }
}

function upperRoom(out, level) {
  const { half, depth, wallHeight } = room;
  box(out, 'lime', -half, half, D + 0.043, D + wallHeight, -depth, depth, lime);
  for (const s of [-1, 1]) {
    const v = s * depth;
    for (const x of [-half, -0.746, 0.746, half]) {
      box(
        out,
        'post',
        x - 0.063,
        x + 0.064,
        D + 0.015,
        D + wallHeight + 0.027,
        v - 0.053,
        v + 0.057,
        postWood[x < 0 ? 2 : 4],
        true,
      );
    }
    for (const [y, h, c] of [
      [0.022, 0.138, darkRed],
      [1.482, 1.58, fadedRed],
      [1.715, 1.832, darkTeal],
    ])
      box(out, 'timber', -half - 0.042, half + 0.048, D + y, D + h, v - 0.066, v + 0.067, c, true);
    for (const [y, h, c] of [
      [0.02, 0.139, darkRed],
      [1.475, 1.582, fadedRed],
      [1.716, 1.815, darkTeal],
    ])
      box(out, 'timber', s * half - 0.043, s * half + 0.045, D + y, D + h, -depth, depth, c, true);
  }
  const frontShutters = [
    [-1.485, 0.593, false],
    [0, 0.896, true],
    [1.485, 0.593, false],
  ];
  const uphillDoors = [
    [-1.422, 0.625, false],
    [1.418, 0.642, false],
  ];
  for (const [s, openings] of [
    [1, frontShutters],
    [-1, uphillDoors],
  ])
    for (const [x, width, paired] of openings) shutter(out, level, x, width, paired, s);
}

function shutter(out, level, x, width, paired, s) {
  const a = x - width / 2,
    b = x + width / 2;
  const v = s * room.depth,
    low = s > 0 ? 0.205 : 0.137,
    mid = s > 0 ? 0.65 : 0.604;
  const boards = (slot, l, r, y, h, near, far, color) =>
    box(
      out,
      slot,
      l,
      r,
      D + y,
      D + h,
      v + Math.min(s * near, s * far),
      v + Math.max(s * near, s * far),
      color,
      true,
    );
  const lower = s > 0 ? (paired ? olives : shutters) : celadon;
  boards('board', a, b, low, mid + 0.011, 0.005, 0.086, lower);
  boards('board', a, b, mid, 1.387, 0.005, 0.089, darkTeal);
  if (level === 0) return;
  for (const q of [a, b])
    boards('board', q - 0.027, q + 0.027, low - 0.013, 1.412, 0.004, 0.104, celadon);
  if (paired) boards('board', x - 0.025, x + 0.025, low - 0.001, 1.412, 0.032, 0.108, paleCeladon);
  for (const y of [low, mid, 1.387]) boards('timber', a, b, y, y + 0.025, 0.085, 0.114, celadon);
  const point = (u, y, d) => [u, D + y, v + s * d];
  const strip = (slot, xa, ya, xb, yb, color) =>
    face(
      out,
      slot,
      [
        point(xa, ya, 0.097),
        point(xb, yb, 0.097),
        point(xb + 0.009, yb + 0.009, 0.097),
        point(xa + 0.009, ya + 0.009, 0.097),
      ],
      color,
      [0, 0, s],
    );
  const count = level === 1 ? 6 : level === 2 ? 12 : 17;
  for (let j = 1; j < count; j++) {
    const q = a + (width * j) / count;
    strip('paint', q, mid + 0.032, q, 1.382, paleCeladon);
    const y = mid + 0.029 + ((1.35 - mid) * j) / count;
    strip('paint', a + 0.025, y, b - 0.027, y, paleCeladon);
  }
  if (level > 1 && s > 0)
    for (let j = 1; j < 8; j++) {
      const q = a + (width * j) / 8;
      strip('board', q, low + 0.075, q + 0.004, mid - 0.034, brushed);
    }
}

const glyphs = [
  [
    [
      [0.12, 0.28],
      [0.19, 0.11],
    ],
    [
      [0.54, 0.04],
      [0.57, 0.16],
    ],
    [
      [0.12, 0.22],
      [0.92, 0.22],
      [0.85, 0.34],
    ],
    [
      [0.31, 0.39],
      [0.72, 0.39],
    ],
    [
      [0.47, 0.39],
      [0.21, 0.58],
      [0.77, 0.58],
      [0.71, 0.51],
    ],
    [
      [0.48, 0.61],
      [0.49, 0.88],
    ],
    [
      [0.26, 0.71],
      [0.76, 0.71],
    ],
    [
      [0.14, 0.88],
      [0.88, 0.88],
    ],
  ],
  [
    [
      [0.12, 0.15],
      [0.13, 0.78],
      [0.46, 0.78],
      [0.46, 0.17],
      [0.12, 0.15],
    ],
    [
      [0.14, 0.44],
      [0.45, 0.45],
    ],
    [
      [0.51, 0.9],
      [0.62, 0.68],
      [0.64, 0.13],
      [0.9, 0.13],
      [0.9, 0.9],
      [0.81, 0.83],
    ],
    [
      [0.65, 0.4],
      [0.88, 0.4],
    ],
    [
      [0.65, 0.63],
      [0.88, 0.63],
    ],
  ],
  [
    [
      [0.15, 0.2],
      [0.32, 0.38],
    ],
    [
      [0.51, 0.07],
      [0.51, 0.44],
    ],
    [
      [0.82, 0.17],
      [0.7, 0.35],
    ],
    [
      [0.15, 0.46],
      [0.88, 0.46],
    ],
    [
      [0.37, 0.49],
      [0.3, 0.71],
      [0.13, 0.89],
    ],
    [
      [0.65, 0.5],
      [0.64, 0.83],
      [0.76, 0.89],
      [0.91, 0.84],
      [0.93, 0.69],
    ],
  ],
];
function plaque(out, level) {
  const v = room.depth + 0.1,
    y = D + 1.452;
  box(out, 'timber', -0.461, 0.461, y, y + 0.33, v - 0.036, v + 0.026, darkRed, true);
  box(out, 'paint', -0.436, 0.436, y + 0.024, y + 0.308, v + 0.025, v + 0.036, dark, true);
  if (level === 0) return;
  for (const [i, glyph] of glyphs.entries())
    for (const stroke of glyph)
      for (const [j, [x, h]] of stroke.slice(0, -1).entries()) {
        const [X, H] = stroke[j + 1],
          u = -0.381 + i * 0.266;
        const a = [u + x * 0.233, y + 0.291 - h * 0.246, v + 0.041],
          b = [u + X * 0.233, y + 0.291 - H * 0.246, v + 0.041];
        const dx = b[0] - a[0],
          dy = b[1] - a[1],
          r = 0.01 / Math.hypot(dx, dy);
        const p = [-dy * r, dx * r];
        face(
          out,
          'paint',
          [
            [a[0] + p[0], a[1] + p[1], a[2]],
            [b[0] + p[0], b[1] + p[1], b[2]],
            [b[0] - p[0], b[1] - p[1], b[2]],
            [a[0] - p[0], a[1] - p[1], a[2]],
          ],
          cream,
          [0, 0, 1],
        );
      }
}

function roofSheets(out, level) {
  const { length, depth, eaves, ridge, endLift } = roof;
  const T = (u, t, s, offset = 0) => [
    u * (length - 0.022 * t),
    D +
      eaves +
      (ridge - eaves) * t * (0.473 + 0.527 * t) +
      endLift * Math.pow(Math.abs(u), 5) * (1 - 0.36 * t) +
      offset,
    s * depth * (1 - t),
  ];
  const ts = level === 0 ? [0, 0.5, 1] : [0, 0.134, 0.302, 0.512, 0.693, 0.849, 1];
  const us =
    level === 0 ? [-1, -0.67, 0, 0.67, 1] : [-1, -0.86, -0.622, -0.34, 0, 0.34, 0.622, 0.86, 1];
  for (const s of [-1, 1]) {
    for (const [j, t] of ts.slice(0, -1).entries()) {
      const v = ts[j + 1];
      for (const [i, u] of us.slice(0, -1).entries()) {
        const w = us[i + 1];
        face(
          out,
          'tile',
          [T(u, t, s), T(w, t, s), T(w, v, s), T(u, v, s)],
          tile[(i + j) % tile.length],
          [0, 1, 0],
        );
      }
    }
    for (const [i, u] of us.slice(0, -1).entries()) {
      const v = us[i + 1],
        a = T(u, 0, s, -0.213),
        b = T(v, 0, s, -0.213);
      if (level > 0) {
        face(
          out,
          'tile',
          [T(u, 0, s), T(v, 0, s), T(v, 0, s, -0.078), T(u, 0, s, -0.078)],
          tile[1],
          [0, 0, s],
        );
        face(out, 'timber', [T(u, 0, s, -0.078), T(v, 0, s, -0.078), b, a], eaveRed, [0, 0, s]);
      } else face(out, 'tile', [T(u, 0, s), T(v, 0, s), b, a], tile[1], [0, 0, s]);
      face(
        out,
        'timber',
        [a, b, [b[0], D + 1.741, s * room.depth], [a[0], D + 1.741, s * room.depth]],
        eaveRed,
        [0, -1, 0],
      );
      face(
        out,
        'tile',
        [T(u, 0.947, s, -0.028), T(v, 0.947, s, -0.028), T(v, 1, s, 0.101), T(u, 1, s, 0.101)],
        tile[i % tile.length],
        [0, 1, 0],
      );
    }
    const count = level === 0 ? 0 : level === 1 ? 18 : level === 2 ? 33 : 39;
    const seg = level === 1 ? [0, 0.32, 0.65, 1] : ts;
    for (let i = 0; i < count; i++) {
      const u = -0.981 + (1.962 * (i + 0.5)) / count,
        w = level === 1 ? 0.03 : 0.017;
      const [x, y, v] = T(u, 0, s);
      for (const [j, t] of seg.slice(0, -1).entries()) {
        const k = seg[j + 1];
        face(
          out,
          'tile',
          [T(u - w, t, s, 0.004), T(u, t, s, 0.03), T(u, k, s, 0.03), T(u - w, k, s, 0.004)],
          tile[(i + 1) % tile.length],
          [0, 1, 0],
        );
        face(
          out,
          'tile',
          [T(u, t, s, 0.03), T(u + w, t, s, 0.004), T(u + w, k, s, 0.004), T(u, k, s, 0.03)],
          tile[(i + 3) % tile.length],
          [0, 1, 0],
        );
      }
      const sides = level > 1 ? 8 : 5;
      for (let j = 0; j < sides; j++) {
        const a = (2 * Math.PI * j) / sides,
          b = (2 * Math.PI * (j + 1)) / sides;
        const disk = (k, r, dy, z) => [x + r * Math.cos(k), y + dy + r * Math.sin(k), z];
        face(
          out,
          'tile',
          [
            [x, y - 0.019, v + s * 0.006],
            disk(a, 0.063, -0.019, v + s * 0.006),
            disk(b, 0.063, -0.019, v + s * 0.006),
          ],
          end[i % end.length],
          [0, 0, s],
        );
        if (level > 1 && i % 2 === 0) {
          const z = s * (depth + 0.002);
          face(
            out,
            'timber',
            [[x, y - 0.164, z], disk(a, 0.044, -0.164, z), disk(b, 0.044, -0.164, z)],
            paleCeladon,
            [0, 0, s],
          );
        }
      }
      if (level > 1 && i % 2 === 0)
        face(
          out,
          'timber',
          [
            [x - 0.043, D + 1.749, s * room.depth],
            [x + 0.046, D + 1.749, s * room.depth],
            [x + 0.043, y - 0.193, s * (depth - 0.028)],
            [x - 0.045, y - 0.193, s * (depth - 0.028)],
          ],
          darkTeal,
          [0, -1, 0],
        );
    }
  }
  for (const s of [-1, 1]) {
    const count = level === 0 ? 6 : level === 1 ? 12 : 18;
    for (let i = 0; i < count; i++) {
      const a = -0.997 + (1.994 * i) / count,
        b = -0.997 + (1.994 * (i + 1)) / count;
      const at = (v, d = 0) => [
        s * (length - 0.019 - d),
        T(s, 1 - Math.abs(v), 1)[1] - 0.067,
        depth * v,
      ];
      const p = at(a, 0),
        q = at(b, 0);
      const tip = (v) => D + 1.619 + 0.113 * Math.abs(v);
      face(
        out,
        'board',
        [p, q, [q[0], tip(b), q[2]], [p[0], tip(a), p[2]]],
        postWood[(i + 2) % 5],
        [s, 0, 0],
      );
      if (level > 0) {
        const tileEdge = (v) => T(s, 1 - Math.abs(v), v >= 0 ? 1 : -1, -0.006);
        face(out, 'tile', [p, q, tileEdge(b), tileEdge(a)], tile[(i + 1) % tile.length], [s, 0, 0]);
      }
      if (level > 1) {
        const r = at(a + 0.002, 0),
          t = at(a + 0.009, 0);
        face(
          out,
          'board',
          [r, t, [t[0], tip(a + 0.009), t[2]], [r[0], tip(a + 0.002), r[2]]],
          darkRed,
          [s, 0, 0],
        );
      }
    }
  }
}

function build(out, level) {
  apronAndPiers(out, level);
  gallery(out, level);
  upperRoom(out, level);
  plaque(out, level);
  roofSheets(out, level);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
