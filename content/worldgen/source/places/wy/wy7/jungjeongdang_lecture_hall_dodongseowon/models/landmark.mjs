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
  shape: { roof, pad, deck, frame, room, stairs, carvingXs },
} = site;
const stones = ['776d59', '93816a', 'a79a84', '97927f', '8b8069', 'af9a7c'].map(rgb);
const slate = ['464c52', '4d5056', '505862', '4c525a', '424c54', '555859'].map(rgb);
const ceramic = ['a8a69a', 'a9a89c', 'a7a79f', 'aeb0a2', 'aab0a7'].map(rgb);
const boards = ['5f4d3c', '665447', '6d5944', '7b634d', '6e5a49', '57483b'].map(rgb);
const aged = rgb('5e4938');
const woodShade = rgb('4f3c2f');
const lattice = rgb('7e6c57');
const deep = rgb('3b322a');
const grain = rgb('8f795e');
const lime = rgb('c9c3b2');
const shade = rgb('a8a495');
const dark = rgb('292725');
const ink = rgb('c5baa3');
const paperTone = ['ddd9cd', 'd2d1c6', 'dcd9cf', 'd3d2c9', 'e2dbcb', 'd8d5cb'].map(rgb);
const stoneHeadsTone = ['91836c', 'a39780', '8a7e67', 'a29378'].map(rgb);
const stoneShadow = rgb('5c5648');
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

function masonryFaces(out, level, side) {
  if (level === 0) return;
  const { half, front, back, top } = pad;
  const light = ['766d5c', '897b67', '7c705b', '938875', '8e806c', '807561'].map(rgb);
  for (const sign of [-1, 1]) {
    const constant = side ? sign * (half + 0.001) : sign > 0 ? front + 0.001 : back - 0.001;
    const normal = side ? [sign, 0, 0] : [0, 0, sign];
    const L = side ? back + 0.026 : -half + 0.031;
    const R = side ? front - 0.027 : half - 0.024;
    const n = level === 1 ? (side ? 6 : 13) : side ? 9 : 23;
    const way = (u, y, pressure) =>
      side ? [constant + sign * pressure, y, u] : [u, y, constant + sign * pressure];
    for (let row = 0; row < (level === 1 ? 4 : 7); row++) {
      const h = top - 0.177 - row * 0.24;
      const widths = Array.from(
        { length: n },
        (_, i) => 0.63 + ((13 * i + 9 * row + sign + 23) % 11) * 0.076,
      );
      const unit = (R - L) / widths.reduce((sum, width) => sum + width, 0);
      let x = L;
      for (const [j, proportion] of widths.entries()) {
        const width = proportion * unit;
        const a = x + 0.016,
          b = x + width - 0.014;
        x += width;
        const y0 = h - (0.227 + 0.007 * ((row + j) % 3));
        const y1 = h - 0.008 * ((2 * row + j) % 4);
        const tint = light[(2 * j + 3 * row + (sign > 0 ? 0 : 1)) % light.length];
        const r = (b - a) * (0.07 + 0.025 * ((j + row * 3) % 6));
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
          face(
            out,
            'stone',
            [
              [0, 1],
              [3, 2],
              [4, 5],
              [7, 6],
            ].map(([a, b]) => placed[a].map((c, i) => (c + placed[b][i]) * 0.5)),
            tint,
            normal,
          );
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

function apron(out, level) {
  const { half, back, front, bottom, top } = pad;
  box(out, 'stone', -half, half, bottom, top - 0.158, back, front, stones[0]);
  box(
    out,
    'tread',
    -half - 0.031,
    half + 0.031,
    top - 0.163,
    top,
    back - 0.021,
    front + 0.03,
    stones[2],
  );
  for (const s of stairs) {
    const n = s.steps;
    for (let i = 0; i < n; i++) {
      const a = s.toe + ((s.arrival - s.toe) * (i + 1)) / n;
      const b = s.toe + ((s.arrival - s.toe) * i) / n;
      const height = s.ground + ((s.top - s.ground) * (i + 1)) / n;
      box(
        out,
        'tread',
        s.center - s.half,
        s.center + s.half,
        s.ground - 0.182,
        height,
        a,
        b,
        stones[(i + 3) % stones.length],
      );
    }
  }
  masonryFaces(out, level, false);
  masonryFaces(out, level, true);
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
  if (level > 1) {
    const count = 44;
    for (let i = 0; i < count; i++) {
      const a = -deck.half + (2 * deck.half * i) / count + 0.008,
        b = a + (2 * deck.half) / count - 0.017;
      const h = deck.top + 0.0011;
      face(
        out,
        'timber',
        [
          [a, h, deck.back + 0.011],
          [b, h, deck.back + 0.013],
          [b, h, deck.front - 0.017],
          [a, h, deck.front - 0.01],
        ],
        boards[(i % 8 === 0 ? 4 : i % 3) % boards.length],
        [0, 1, 0],
      );
    }
  }
}

function stoneHeads(out, level) {
  if (level < 1) return;
  const v = pad.front - 0.048;
  const y = pad.top - 0.349;
  const rings = [
    [0, 0.182, 0.194, 0.018],
    [0.12, 0.165, 0.169, 0.001],
    [0.236, 0.148, 0.147, -0.024],
    [0.358, 0.127, 0.091, -0.043],
    [0.419, 0.091, 0.066, -0.034],
  ];
  const n = level === 1 ? 7 : 11;
  for (const [i, u] of carvingXs.entries()) {
    const scale = i % 2 ? 0.94 : 1.03;
    const tint = stoneHeadsTone[i];
    const point = ([at, wide, high, shift], j) => {
      const q = (j * 2 * Math.PI) / n;
      return [u + wide * scale * Math.cos(q), y + shift + high * Math.sin(q), v + at];
    };
    for (const [j, a] of rings.slice(0, -1).entries()) {
      const b = rings[j + 1];
      for (let k = 0; k < n; k++) {
        const q = ((k + 0.5) * 2 * Math.PI) / n;
        face(out, 'stone', [point(a, k), point(a, k + 1), point(b, k + 1), point(b, k)], tint, [
          Math.cos(q),
          Math.sin(q),
          0.18,
        ]);
      }
    }
    const nose = rings.at(-1);
    for (let k = 0; k < n; k++)
      face(
        out,
        'stone',
        [[u, y + nose[3], v + nose[0] + 0.018], point(nose, k), point(nose, k + 1)],
        tint,
        [0, 0, 1],
      );
    if (level < 2) continue;
    for (const side of [-1, 1]) {
      const flash = (q, r) => [
        u + side * (0.166 + r * 0.12),
        y + 0.056 + r * Math.cos(q),
        v + 0.135 + r * Math.sin(q),
      ];
      for (let j = 0; j < 10; j++) {
        const a = (j * Math.PI) / 5,
          b = ((j + 1) * Math.PI) / 5;
        face(
          out,
          'stone',
          [flash(a, 0.095), flash(b, 0.095), flash(b, 0.061), flash(a, 0.061)],
          stones[(j + i) % stones.length],
          [side, 0, 0],
        );
      }
    }
    const p = v + 0.434;
    face(
      out,
      'accent',
      [
        [u - 0.067, y - 0.073, p],
        [u + 0.075, y - 0.079, p],
        [u + 0.061, y - 0.065, p],
        [u - 0.066, y - 0.058, p],
      ],
      stoneShadow,
      [0, 0, 1],
    );
    const rim = (j, radius, z) => {
      const t = (j * 2 * Math.PI) / 9;
      return [u + 0.069 * radius * Math.cos(t), y - 0.111 + 0.052 * radius * Math.sin(t), v + z];
    };
    for (let j = 0; j < 9; j++) {
      const a = rim(j, 1, 0.4),
        b = rim(j + 1, 1, 0.4),
        c = rim(j + 1, 0.73, 0.439),
        d = rim(j, 0.73, 0.439);
      face(out, 'stone', [a, b, c, d], tint, [0, 0, 1]);
      face(
        out,
        'stone',
        [[u, y - 0.11, v + 0.452], d, c],
        stones[(i + 1) % stones.length],
        [0, 0, 1],
      );
    }
  }
}

function column(out, u, v, index, level) {
  const sides = [6, 8, 11, 14][level],
    low = deck.top - 0.002,
    top = frame.beam + 0.054;
  const r = 0.175 + (index % 3) * 0.007;
  const point = (a, h, thickness = 0) => {
    const factor = (h - low) / (top - low),
      radius = r * (1 - factor * 0.132) + thickness;
    return [u + factor * 0.012 + radius * Math.cos(a), h, v + radius * Math.sin(a)];
  };
  for (let i = 0; i < sides; i++) {
    const a = (i * 2 * Math.PI) / sides,
      b = ((i + 1) * 2 * Math.PI) / sides,
      q = (a + b) * 0.5;
    const west = Math.cos(q),
      north = Math.sin(q),
      normal = [west, 0, north];
    const uv = ([x, h, z]) => [-north * (x - u) + west * (z - v), h];
    face(
      out,
      'post',
      [point(a, low), point(b, low), point(b, top), point(a, top)],
      boards[(i % 7 === 0 ? index + 1 : index) % boards.length],
      normal,
      uv,
    );
    if (v === frame.v[2]) {
      const [start, end] = frame.wraps;
      face(
        out,
        'accent',
        [
          point(a, start, 0.003),
          point(b, start + 0.004, 0.003),
          point(b, end, 0.003),
          point(a, end - 0.006, 0.003),
        ],
        paperTone[index % paperTone.length],
        normal,
        uv,
      );
    }
  }
}

function sideRoom(out, left, right, side, level) {
  const {
    face: z,
    rear,
    head,
    shutter: [bottom, top],
    transom,
  } = room;
  const base = deck.top + 0.024;
  const middle = (left + right) / 2,
    half = 0.72;
  if (level === 0) {
    box(out, 'cap', left, right, base, head, z - 0.12, z, lime, true);
    box(out, 'cap', left, right, base, head, rear, rear + 0.12, shade, true);
    for (const u of [left, right])
      box(out, 'cap', u - 0.061, u + 0.061, base, head, rear, z, shade, true);
    box(
      out,
      'plank',
      middle - half,
      middle + half,
      1.512,
      2.719,
      z + 0.006,
      z + 0.022,
      boards[1],
      true,
    );
    return;
  }
  for (const [a, b] of [
    [left, middle - half],
    [middle + half, right],
  ])
    box(out, 'cap', a, b, base, head, z - 0.13, z, lime, true);
  box(out, 'cap', middle - half, middle + half, top, head, z - 0.131, z, lime, true);
  box(out, 'plank', middle - half, middle + half, base, bottom, z - 0.135, z, boards[1], true);
  for (const [a, b] of [
    [middle - half, middle - 0.022],
    [middle + 0.022, middle + half],
  ])
    latticePanel(out, level, a, b, bottom, top, z + 0.008);
  box(
    out,
    'timber',
    middle - 0.047,
    middle + 0.047,
    bottom - 0.037,
    top + 0.016,
    z - 0.061,
    z + 0.024,
    aged,
    true,
  );
  const inner = side > 0 ? left : right;
  for (const u of [inner, side > 0 ? right : left]) {
    box(out, 'cap', u - 0.065, u + 0.065, base, head, rear, z, shade, true);
    for (const h of [1.29, 2.677, 3.539])
      box(out, 'timber', u - 0.079, u + 0.079, h - 0.049, h + 0.062, rear, z, aged, true);
  }
  box(out, 'cap', left, right, base, head, rear, rear + 0.115, shade, true);
  for (const h of [1.403, top, transom]) {
    box(
      out,
      'timber',
      left - 0.027,
      right + 0.019,
      h - 0.054,
      h + 0.056,
      z - 0.086,
      z + 0.031,
      boards[0],
      true,
    );
  }
}

function shelter(out, level) {
  const { x, v, beam, upper } = frame;
  for (const [i, u] of x.entries()) {
    for (const z of v) {
      if (z === v[1] && i > 0 && i < x.length - 1) continue;
      column(out, u, z, i, level);
      if (level > 0) {
        box(
          out,
          'tread',
          u - 0.222,
          u + 0.218,
          deck.top - 0.041,
          deck.top + 0.079,
          z - 0.197,
          z + 0.202,
          stones[i % stones.length],
          true,
        );
        box(
          out,
          'timber',
          u - 0.248,
          u + 0.248,
          beam - 0.159,
          beam + 0.028,
          z - 0.221,
          z + 0.241,
          aged,
          true,
        );
      }
    }
    box(
      out,
      'timber',
      u - 0.119,
      u + 0.12,
      beam - 0.053,
      upper - 0.078,
      v[0] - 0.149,
      v[2] + 0.254,
      boards[0],
      true,
    );
  }
  for (const z of v)
    box(out, 'timber', -6.508, 6.511, beam, upper, z - 0.166, z + 0.167, aged, true);
  const {
    left,
    right,
    inner: [a, b],
    rear,
    head,
    clearRear: [l, r],
  } = room;
  sideRoom(out, left, a, -1, level);
  sideRoom(out, b, right, 1, level);
  const darkWall = (u, w, y, h) =>
    box(out, 'plank', u, w, y, h, rear - 0.022, rear + 0.106, deep, true);
  darkWall(a, l, deck.top + 0.011, head);
  darkWall(r, b, deck.top + 0.011, head);
  darkWall(l, r, 3.31, head);
  if (level > 0)
    for (const [u, w] of [
      [a + 0.249, l - 0.21],
      [r + 0.21, b - 0.249],
    ]) {
      for (const z of [1.145, 1.892, 2.906, 3.39])
        box(out, 'timber', u, w, z - 0.029, z + 0.032, rear + 0.08, rear + 0.145, boards[0], true);
      const n = level > 1 ? 20 : 10;
      for (let i = 0; i < n; i++) {
        const x = u + ((w - u) * i) / n;
        face(
          out,
          'plank',
          [
            [x, 1.902, rear + 0.116],
            [x + 0.013, 1.902, rear + 0.116],
            [x + 0.013, 2.877, rear + 0.116],
            [x, 2.877, rear + 0.116],
          ],
          lattice,
          [0, 0, 1],
        );
      }
    }
  box(out, 'timber', -6.355, 6.351, upper - 0.095, upper - 0.028, v[0], v[2], deep, true);
  if (level > 1)
    for (let i = 0; i < 45; i++) {
      const x = -6.22 + i * 0.282;
      box(
        out,
        'timber',
        x - 0.027,
        x + 0.027,
        upper - 0.146,
        upper - 0.083,
        v[0] + 0.062,
        v[2] - 0.037,
        boards[i % boards.length],
        true,
      );
    }
}
const ideographs = {
  中: [
    [
      [0.12, 0.29],
      [0.87, 0.29],
      [0.86, 0.68],
      [0.13, 0.68],
      [0.12, 0.29],
    ],
    [
      [0.5, 0.07],
      [0.5, 0.93],
    ],
  ],
  正: [
    [
      [0.13, 0.18],
      [0.89, 0.17],
    ],
    [
      [0.52, 0.18],
      [0.51, 0.88],
    ],
    [
      [0.52, 0.52],
      [0.85, 0.51],
    ],
    [
      [0.25, 0.41],
      [0.26, 0.89],
    ],
    [
      [0.08, 0.89],
      [0.94, 0.88],
    ],
  ],
  堂: [
    [
      [0.48, 0.06],
      [0.49, 0.39],
    ],
    [
      [0.15, 0.12],
      [0.28, 0.25],
    ],
    [
      [0.81, 0.11],
      [0.69, 0.26],
    ],
    [
      [0.16, 0.38],
      [0.13, 0.52],
    ],
    [
      [0.15, 0.38],
      [0.86, 0.38],
      [0.82, 0.52],
    ],
    [
      [0.35, 0.51],
      [0.66, 0.51],
      [0.65, 0.67],
      [0.34, 0.67],
      [0.35, 0.51],
    ],
    [
      [0.5, 0.67],
      [0.5, 0.9],
    ],
    [
      [0.27, 0.78],
      [0.73, 0.78],
    ],
    [
      [0.15, 0.9],
      [0.87, 0.9],
    ],
  ],
  道: [
    [
      [0.11, 0.18],
      [0.26, 0.29],
    ],
    [
      [0.1, 0.47],
      [0.26, 0.47],
      [0.18, 0.74],
      [0.09, 0.83],
    ],
    [
      [0.18, 0.74],
      [0.42, 0.9],
      [0.96, 0.91],
    ],
    [
      [0.48, 0.08],
      [0.57, 0.21],
    ],
    [
      [0.82, 0.07],
      [0.72, 0.23],
    ],
    [
      [0.37, 0.26],
      [0.94, 0.26],
    ],
    [
      [0.63, 0.27],
      [0.58, 0.4],
    ],
    [
      [0.44, 0.4],
      [0.87, 0.4],
      [0.87, 0.77],
      [0.44, 0.77],
      [0.44, 0.4],
    ],
    [
      [0.46, 0.51],
      [0.86, 0.51],
    ],
    [
      [0.46, 0.64],
      [0.86, 0.64],
    ],
  ],
  東: [
    [
      [0.09, 0.24],
      [0.91, 0.23],
    ],
    [
      [0.5, 0.08],
      [0.5, 0.95],
    ],
    [
      [0.21, 0.39],
      [0.76, 0.38],
      [0.77, 0.69],
      [0.22, 0.69],
      [0.21, 0.39],
    ],
    [
      [0.22, 0.54],
      [0.78, 0.54],
    ],
    [
      [0.48, 0.68],
      [0.22, 0.87],
      [0.09, 0.93],
    ],
    [
      [0.54, 0.68],
      [0.77, 0.87],
      [0.91, 0.93],
    ],
  ],
  書: [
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
  院: [
    [
      [0.12, 0.15],
      [0.34, 0.15],
      [0.3, 0.41],
      [0.35, 0.53],
      [0.25, 0.67],
    ],
    [
      [0.12, 0.15],
      [0.12, 0.93],
    ],
    [
      [0.63, 0.12],
      [0.68, 0.25],
    ],
    [
      [0.41, 0.32],
      [0.39, 0.48],
    ],
    [
      [0.41, 0.32],
      [0.91, 0.32],
      [0.88, 0.49],
    ],
    [
      [0.48, 0.49],
      [0.82, 0.49],
    ],
    [
      [0.44, 0.6],
      [0.9, 0.6],
    ],
    [
      [0.6, 0.61],
      [0.57, 0.8],
      [0.42, 0.93],
    ],
    [
      [0.74, 0.6],
      [0.74, 0.9],
      [0.89, 0.92],
    ],
  ],
};
function plaques(out, level) {
  for (const [name, half, low, depth] of [
    ['院書東道', 0.886, 3.305, 1.879],
    ['堂正中', 0.62, 2.943, 1.699],
  ]) {
    const above = low + 0.348;
    box(out, 'timber', -half, half, low, above, depth - 0.035, depth + 0.021, aged, true);
    box(
      out,
      'accent',
      -half + 0.03,
      half - 0.03,
      low + 0.014,
      above - 0.018,
      depth + 0.019,
      depth + 0.026,
      dark,
      true,
    );
    if (level === 0) continue;
    for (const [i, key] of [...name].entries())
      for (const stroke of ideographs[key])
        for (const [j, [x, y]] of stroke.slice(0, -1).entries()) {
          const [a, b] = stroke[j + 1],
            gap = (2 * half - 0.14) / name.length;
          const origin = -half + 0.082 + i * gap;
          const p = [origin + x * (gap - 0.034), above - 0.045 - y * 0.254, depth + 0.028];
          const q = [origin + a * (gap - 0.034), above - 0.045 - b * 0.254, depth + 0.028];
          const dx = q[0] - p[0],
            dy = q[1] - p[1],
            k = 0.011 / Math.hypot(dx, dy);
          const offset = ([u, h, v], f) => [u - f * dy * k, h + f * dx * k, v];
          face(
            out,
            'accent',
            [offset(p, -1), offset(q, -1), offset(q, 1), offset(p, 1)],
            ink,
            [0, 0, 1],
          );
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
  const count = level === 0 ? 0 : level === 1 ? 16 : level === 2 ? 56 : 68;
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
        [a, b, [w[0] * 6.534, 4.251, s * 2.56], [u[0] * 6.534, 4.251, s * 2.56]],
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
      [pair[3], pair[2], [s * 6.534, 4.251, 2.56], [s * 6.534, 4.251, -2.56]],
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
            y + 0.073 * Math.sin((i * Math.PI) / 4),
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
          v = s * 2.608,
          h = y - 0.176;
        const x0 = u * (length - 0.048),
          x1 = u * 6.534;
        const a = [x0 - 0.044, h, k],
          b = [x0 + 0.044, h, k],
          c = [x1 + 0.041, 4.205, v],
          d = [x1 - 0.041, 4.205, v];
        const cap = (p) => [p[0], p[1] + 0.072, p[2]];
        face(out, 'timber', [a, b, c, d], i % 4 ? boards[0] : woodShade, [0, -1, 0]);
        face(out, 'timber', [a, d, cap(d), cap(a)], woodShade, [-1, 0, 0]);
        face(out, 'timber', [b, c, cap(c), cap(b)], woodShade, [1, 0, 0]);
        face(out, 'accent', [a, b, cap(b), cap(a)], i % 4 ? boards[3] : boards[2], [0, 0, s]);
      }
    }
    if (level > 0) {
      const v = s * 2.529;
      box(out, 'timber', -6.588, 6.587, 4.224, 4.352, v - 0.072, v + 0.072, aged, true);
    }
  }
}
function build(out, level) {
  apron(out, level);
  stoneHeads(out, level);
  shelter(out, level);
  plaques(out, level);
  gable(out, level);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
