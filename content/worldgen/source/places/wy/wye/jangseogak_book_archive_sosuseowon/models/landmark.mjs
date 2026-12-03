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
  shape: { roof, pad, frame, room, stair },
} = site;
const stones = ['82786a', '8c8171', 'aa9b80', '938672', '9c8b73'].map(rgb);
const slate = ['434a53', '49505a', '515963', '4c5259', '49515b', '545a61'].map(rgb);
const ceramic = ['c7c7b8', 'cbc9bc', 'c2c5bc', 'c0c0b7', 'ccc8b9'].map(rgb);
const boards = ['806752', '88715c', '917c65', '7d6b5a', '75614f'].map(rgb);
const aged = rgb('73614f');
const woodShade = rgb('614e3d');
const woodWarm = rgb('927155');
const lattice = rgb('8a7762');
const deep = rgb('423a32');
const grain = rgb('9f8d71');
const lime = rgb('d1cbc0');
const warmLime = rgb('b8a98b');
const shade = rgb('bab6aa');
const dark = rgb('2d2d29');
const ink = rgb('bcb09b');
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
  const { center, half, arrival, toe, westTop, eastTop, bottom } = stair;
  const a = center - half,
    b = center + half;
  const top = [
    [a, westTop, arrival],
    [b, eastTop, arrival],
    [b, eastTop, toe],
    [a, westTop, toe],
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

function masonryFaces(out, level, side) {
  if (level === 0) return;
  const { half, front, back, top } = pad;
  const light = ['766d5c', '897b67', '7c705b', '938875', '8e806c', '807561'].map(rgb);
  for (const sign of [-1, 1]) {
    const constant = side ? sign * (half + 0.001) : sign > 0 ? front + 0.001 : back - 0.001;
    const normal = side ? [sign, 0, 0] : [0, 0, sign];
    const L = side ? back + 0.026 : -half + 0.031;
    const R = side ? front - 0.027 : half - 0.024;
    const n = side ? 5 : 9;
    const way = (u, y, pressure) =>
      side ? [constant + sign * pressure, y, u] : [u, y, constant + sign * pressure];
    for (let row = 0; row < 4; row++) {
      const h = top - 0.079 - row * 0.204;
      const widths = Array.from(
        { length: n },
        (_, i) => 0.66 + ((13 * i + 9 * row + sign + 23) % 11) * 0.069,
      );
      const unit = (R - L) / widths.reduce((sum, width) => sum + width, 0);
      let x = L;
      for (const [j, proportion] of widths.entries()) {
        const width = proportion * unit;
        const a = x + 0.016,
          b = x + width - 0.014;
        x += width;
        const y0 = h - (0.191 + 0.006 * ((row + j) % 3));
        const y1 = h - 0.008 * ((2 * row + j) % 4);
        const tint = light[(2 * j + 3 * row + (sign > 0 ? 0 : 1)) % light.length];
        const r = (b - a) * 0.18;
        const q = [
          [a + r, y0 + 0.015],
          [b - r * 0.93, y0],
          [b, y0 + 0.043],
          [b - r * 0.27, y1 - 0.04],
          [b - r * 0.95, y1 - 0.01],
          [a + r * 0.71, y1],
          [a, y1 - 0.056],
          [a + r * 0.21, y0 + 0.046],
        ];
        const center = [0.49 * a + 0.51 * b, 0.48 * y0 + 0.52 * y1];
        const placed = q.map(([u, y]) => way(u, y, 0.002));
        const c = way(...center, level > 1 ? 0.021 + (j % 3) * 0.004 : 0.004);
        if (level === 1) {
          for (const [i, p] of placed.entries())
            face(out, 'stone', [c, p, placed[(i + 1) % placed.length]], tint, normal);
          continue;
        }
        for (const [i, p] of placed.entries()) {
          const k = (i + 1) % placed.length;
          const color = i < 3 ? light[(i + j) % light.length] : tint;
          face(out, 'stone', [c, p, placed[k]], color, normal);
        }
      }
    }
  }
}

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
  const y = frame.base + 0.016;
  const count = [5, 7, 10, 13][level],
    bottomRadius = 0.141 + 0.011 * (i % 3),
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
        edge(s, topRadius, frame.upper + 0.022, 0.013),
        edge(q, topRadius, frame.upper + 0.022, 0.013),
      ],
      boards[(j % 6 === 0 ? i + 1 : i) % boards.length],
      [Math.cos(mid), 0, Math.sin(mid)],
      ([x, h, z]) => [(x - u) * -Math.sin(mid) + (z - v) * Math.cos(mid), h],
    );
  }
}

function platform(out, level) {
  const { half, back, front, bottom, top } = pad;
  box(out, 'stone', -half, half, bottom, top - 0.061, back, front, stones[0]);
  box(out, 'tread', -half, half, top - 0.068, top, back, front, stones[2]);
  approachApron(out);
  masonryFaces(out, level, false);
  masonryFaces(out, level, true);
  const { left, right } = room;
  box(out, 'cap', left, right, top, room.base + 0.02, room.back, room.front, warmLime, true);
  for (const [i, x] of frame.x.entries()) {
    for (const v of [frame.front, frame.back]) {
      box(
        out,
        'tread',
        x - 0.177,
        x + 0.184,
        top,
        frame.base + 0.035,
        v - 0.179,
        v + 0.178,
        stones[i],
        true,
      );
    }
  }
}

function doors(out, level, [a, b], gridded) {
  const { front, doorBottom: bottom, doorTop: top, latticeBottom: lattice } = room;
  const mid = (a + b) / 2;
  for (const u of [a, mid, b])
    box(
      out,
      'post',
      u - 0.028,
      u + 0.028,
      bottom,
      top,
      front - 0.028,
      front + 0.024,
      boards[2],
      true,
    );
  for (const y of [bottom, top - 0.045])
    box(
      out,
      'timber',
      a - 0.033,
      b + 0.031,
      y,
      y + 0.051,
      front - 0.022,
      front + 0.035,
      boards[2],
      true,
    );
  const borders = [
    [a + 0.023, mid - 0.015],
    [mid + 0.017, b - 0.022],
  ];
  for (const [i, [l, r]] of borders.entries()) {
    const deck = gridded ? lattice : top - 0.014;
    const y = bottom + 0.031;
    box(
      out,
      'plank',
      l,
      r,
      y,
      deck,
      front - 0.031,
      front + 0.009,
      gridded ? woodWarm : boards[0],
      true,
    );
    if (gridded) latticePanel(out, level, l, r, lattice, top - 0.026, front + 0.01);
    if (level < 1) continue;
    const h = deck - 0.038;
    for (const q of [l + 0.008, r - 0.04])
      box(out, 'plank', q, q + 0.032, y + 0.017, h, front + 0.006, front + 0.018, boards[1], true);
    const bands = gridded ? [deck - 0.019] : [bottom + 0.412, bottom + 0.863, top - 0.067];
    for (const z of bands)
      box(
        out,
        'timber',
        l + 0.007,
        r - 0.007,
        z - 0.022,
        z + 0.021,
        front + 0.009,
        front + 0.031,
        boards[(i + 2) % boards.length],
        true,
      );
    box(
      out,
      'accent',
      mid + (i ? 0.044 : -0.076),
      mid + (i ? 0.073 : -0.044),
      lattice - 0.048,
      lattice + 0.005,
      front + 0.028,
      front + 0.043,
      dark,
      true,
    );
  }
}

function timberFrame(out, level) {
  const { left, right, front, back, base, head, leftDoor, rightDoor, doorBottom, doorTop } = room;
  const infill = [left, ...leftDoor, ...rightDoor, right];
  const panel = (a, b, y, h) => box(out, 'cap', a, b, y, h, front - 0.104, front, lime);
  for (const [i, a] of infill.slice(0, -1).entries()) {
    const b = infill[i + 1];
    if (i % 2 === 0) panel(a, b, base, head);
    else {
      panel(a, b, base, doorBottom);
      panel(a, b, doorTop, head);
    }
  }
  doors(out, level, leftDoor, true);
  doors(out, level, rightDoor, false);
  box(out, 'cap', left, right, base, head, back, back + 0.112, shade, true);
  for (const [i, u] of frame.x.entries())
    for (const v of [frame.front, frame.back]) {
      column(out, u, v, i, level);
      box(
        out,
        'timber',
        u - 0.208,
        u + 0.207,
        frame.upper - 0.188,
        frame.upper - 0.036,
        v - 0.161,
        v + 0.162,
        boards[(i + 1) % boards.length],
        true,
      );
    }
  for (const v of [front, back]) {
    for (const [i, h] of [frame.sill, 2.488, frame.upper - 0.071].entries()) {
      box(
        out,
        'timber',
        -2.561,
        2.557,
        h - 0.058,
        h + 0.061,
        v - 0.064,
        v + 0.059,
        boards[(i + 2) % boards.length],
        true,
      );
    }
    box(
      out,
      'timber',
      -2.649,
      2.648,
      frame.upper - 0.04,
      frame.eaveBeam,
      v - 0.178,
      v + 0.176,
      boards[0],
      true,
    );
  }
  for (const s of [-1, 1]) {
    const u = s * 2.446;
    box(out, 'cap', u - 0.061, u + 0.061, base, head, back, front, shade, true);
    for (const h of [frame.sill, 1.768, frame.upper - 0.11]) {
      box(
        out,
        'timber',
        u - 0.065,
        u + 0.073,
        h - 0.062,
        h + 0.059,
        frame.back - 0.009,
        frame.front + 0.017,
        boards[3],
        true,
      );
    }
    face(
      out,
      'cap',
      [
        [u, head, -1.06],
        [u, head, 1.045],
        [u, 3.646, 0.01],
      ],
      shade,
      [s, 0, 0],
    );
    if (level > 0) {
      const q = u + s * 0.007;
      for (const k of [-1, 1]) {
        face(
          out,
          'timber',
          [
            [q, head + 0.061, k * 1.058],
            [q, 3.66, 0],
            [q, 3.559, 0],
            [q, head - 0.037, k * 1.058],
          ],
          boards[0],
          [s, 0, 0],
        );
      }
    }
  }
}
// The original plaque reads 藏書閣, right to left.
const symbols = [
  [
    [
      [0.08, 0.1],
      [0.34, 0.11],
      [0.34, 0.38],
      [0.13, 0.37],
    ],
    [
      [0.11, 0.11],
      [0.12, 0.94],
    ],
    [
      [0.6, 0.1],
      [0.88, 0.1],
      [0.88, 0.94],
    ],
    [
      [0.6, 0.1],
      [0.6, 0.36],
      [0.86, 0.36],
    ],
    [
      [0.47, 0.38],
      [0.35, 0.5],
    ],
    [
      [0.36, 0.49],
      [0.64, 0.5],
      [0.41, 0.68],
      [0.22, 0.71],
    ],
    [
      [0.43, 0.54],
      [0.74, 0.69],
    ],
    [
      [0.34, 0.73],
      [0.62, 0.73],
      [0.62, 0.91],
      [0.34, 0.91],
      [0.34, 0.73],
    ],
  ],
  [
    [
      [0.25, 0.17],
      [0.76, 0.17],
      [0.76, 0.39],
      [0.22, 0.39],
    ],
    [
      [0.14, 0.27],
      [0.87, 0.27],
    ],
    [
      [0.49, 0.09],
      [0.49, 0.58],
    ],
    [
      [0.22, 0.49],
      [0.79, 0.49],
    ],
    [
      [0.11, 0.59],
      [0.89, 0.59],
    ],
    [
      [0.28, 0.67],
      [0.75, 0.67],
      [0.75, 0.94],
      [0.28, 0.94],
      [0.28, 0.67],
    ],
    [
      [0.29, 0.8],
      [0.74, 0.8],
    ],
  ],
  [
    [
      [0.06, 0.18],
      [0.94, 0.18],
    ],
    [
      [0.24, 0.08],
      [0.25, 0.28],
    ],
    [
      [0.7, 0.08],
      [0.67, 0.28],
    ],
    [
      [0.14, 0.39],
      [0.88, 0.38],
    ],
    [
      [0.13, 0.4],
      [0.13, 0.75],
      [0.06, 0.94],
    ],
    [
      [0.25, 0.5],
      [0.57, 0.5],
      [0.57, 0.61],
      [0.27, 0.61],
      [0.27, 0.8],
      [0.57, 0.8],
    ],
    [
      [0.38, 0.5],
      [0.38, 0.8],
    ],
    [
      [0.62, 0.3],
      [0.65, 0.65],
      [0.82, 0.88],
      [0.91, 0.91],
    ],
    [
      [0.84, 0.51],
      [0.72, 0.75],
      [0.54, 0.91],
    ],
  ],
];
function plaque(out, level) {
  const u = 1.231,
    v = frame.front + 0.138,
    y = 2.516;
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

function gable(out, level) {
  const { length, depth, eaves, ridge, endLift } = roof;
  const T = (u, t, s, h = 0) => [
    u * length,
    eaves +
      (ridge - eaves) * t * (0.361 + 0.639 * t) +
      endLift * Math.pow(Math.abs(u), 5) * (1 - 0.51 * t) +
      h,
    s * depth * (1 - t),
  ];
  const range =
    level === 0
      ? [0, 0.35, 0.69, 1]
      : level === 1
        ? [0, 0.216, 0.488, 0.739, 1]
        : [0, 0.12, 0.254, 0.427, 0.612, 0.786, 0.901, 1];
  const count = level === 0 ? 0 : level === 1 ? 14 : level === 2 ? 27 : 34;
  const coarse = [
    [-1, 0],
    [-0.58, 0],
    [0, 0],
    [0.58, 0],
    [1, 0],
  ];
  const lanes = count
    ? [
        ...Array.from({ length: count }, (_, i) => [
          [-1 + (2 * i) / count, 0],
          [-1 + (2 * (i + 0.5)) / count, 0.04],
          [-1 + (2 * (i + 0.735)) / count, 0.008],
        ]).flat(),
        [1, 0],
      ]
    : coarse;
  const metric = ([x, , z]) => [x, Math.abs(z) * 1.186];
  for (const s of [-1, 1]) {
    const U = ([x, d], t) => T(x, t, s, d * (1 - 0.72 * t));
    for (const [j, t] of range.slice(0, -1).entries()) {
      const k = range[j + 1];
      for (const [i, u] of lanes.slice(0, -1).entries()) {
        const w = lanes[i + 1];
        face(
          out,
          'roof',
          [U(u, t), U(w, t), U(w, k), U(u, k)],
          slate[(Math.floor(i / 3) + j * 2) % slate.length],
          [0, 1, 0],
          metric,
        );
      }
      const a = T(s, t, -1),
        b = T(s, t, 1),
        c = T(s, k, 1);
      const pts = k < 1 ? [a, b, c, T(s, k, -1)] : [a, b, c];
      face(out, 'timber', pts, j % 2 ? aged : woodShade, [s, 0, 0]);
    }
    for (const [i, u] of lanes.slice(0, -1).entries()) {
      const w = lanes[i + 1],
        a = T(u[0], 0, s, -0.086),
        b = T(w[0], 0, s, -0.086);
      face(out, 'roof', [U(u, 0), U(w, 0), b, a], slate[Math.floor(i / 3) % slate.length], [
        0,
        0,
        s,
      ]);
      face(
        out,
        'timber',
        [a, b, [w[0] * 2.528, 2.896, s * 1.107], [u[0] * 2.528, 2.896, s * 1.107]],
        aged,
        [0, -1, 0],
      );
    }
    for (const [i, u] of coarse.slice(0, -1).entries()) {
      const w = coarse[i + 1];
      face(
        out,
        'roof',
        [
          T(u[0], 0.915, s, -0.013),
          T(w[0], 0.915, s, -0.013),
          T(w[0], 1, s, 0.109),
          T(u[0], 1, s, 0.109),
        ],
        slate[(i + 2) % slate.length],
        [0, 1, 0],
        metric,
      );
    }
    const pair = [T(s, 0, -1), T(s, 0, 1), T(s, 0, 1, -0.086), T(s, 0, -1, -0.086)];
    face(out, 'timber', pair, aged, [s, 0, 0]);
    face(
      out,
      'timber',
      [pair[3], pair[2], [s * 2.528, 2.896, 1.107], [s * 2.528, 2.896, -1.107]],
      aged,
      [s, 0, 0],
    );
    face(
      out,
      'roof',
      [T(s, 0.915, -1, -0.013), T(s, 0.915, 1, -0.013), T(s, 1, 1, 0.109)],
      slate[2],
      [s, 0, 0],
    );
    if (level === 0) continue;
    for (const [j, t] of range.slice(0, -1).entries()) {
      const k = range[j + 1];
      for (const q of [-1, 1]) {
        const a = T(s, t, q),
          b = T(s, k, q);
        face(
          out,
          'timber',
          [
            [a[0] + s * 0.008, a[1] - 0.106, a[2]],
            [b[0] + s * 0.008, b[1] - 0.106, b[2]],
            [b[0] + s * 0.008, b[1] - 0.025, b[2]],
            [a[0] + s * 0.008, a[1] - 0.026, a[2]],
          ],
          j % 2 ? aged : woodShade,
          [s, 0, 0],
        );
      }
    }
    if (level > 1) {
      for (const t of [0.065, 0.156, 0.261, 0.363, 0.473, 0.579, 0.683, 0.788, 0.885, 0.959]) {
        for (const q of [-1, 1]) {
          const [x, y, z] = T(s, t, q, -0.034);
          const rim = (i) => [
            x + s * 0.016,
            y + 0.051 * Math.sin((i * Math.PI) / 4),
            z + 0.047 * Math.cos((i * Math.PI) / 4),
          ];
          for (let i = 0; i < 8; i++)
            face(out, 'accent', [[x + s * 0.016, y, z], rim(i), rim(i + 1)], ceramic[0], [s, 0, 0]);
        }
      }
    }
    for (let i = 0; i < count; i++) {
      const u = -1 + (2 * (i + 0.5)) / count;
      const [x, y, z] = T(u, 0, s),
        n = level === 1 ? 5 : 8,
        r = level === 1 ? 0.076 : 0.066;
      for (let j = 0; j < n; j++) {
        const a = (2 * Math.PI * j) / n,
          b = (2 * Math.PI * (j + 1)) / n;
        const P = (t, h, l, o) => [x + l * Math.cos(t), y + h + l * Math.sin(t), z + s * o];
        face(
          out,
          'accent',
          [[x, y - 0.021, z + s * 0.008], P(a, -0.021, r, 0.008), P(b, -0.021, r, 0.008)],
          ceramic[i % ceramic.length],
          [0, 0, s],
        );
        if (i % 2 === 0) {
          const d = -0.081,
            h = -0.176,
            q = 0.058;
          face(
            out,
            'timber',
            [[x, y + h, z + s * d], P(a, h, q, d), P(b, h, q, d)],
            i % 4 ? boards[0] : boards[2],
            [0, 0, s],
          );
        }
      }
      if (level > 1) {
        const k = s * (depth - 0.098),
          v = s * 1.175,
          h = y - 0.176;
        const x0 = u * (length - 0.048),
          x1 = u * 2.528;
        const a = [x0 - 0.044, h, k],
          b = [x0 + 0.044, h, k],
          c = [x1 + 0.041, 2.864, v],
          d = [x1 - 0.041, 2.864, v];
        const cap = (p) => [p[0], p[1] + 0.072, p[2]];
        face(out, 'timber', [a, b, c, d], i % 4 ? boards[0] : woodShade, [0, -1, 0]);
        face(out, 'timber', [a, d, cap(d), cap(a)], woodShade, [-1, 0, 0]);
        face(out, 'timber', [b, c, cap(c), cap(b)], woodShade, [1, 0, 0]);
        face(out, 'accent', [a, b, cap(b), cap(a)], i % 4 ? boards[3] : boards[2], [0, 0, s]);
      }
    }
    if (level > 0) {
      const v = s * 1.116;
      box(out, 'timber', -2.621, 2.619, 2.856, 2.965, v - 0.072, v + 0.072, aged, true);
    }
  }
}
function build(out, level) {
  platform(out, level);
  timberFrame(out, level);
  plaque(out, level);
  gable(out, level);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
