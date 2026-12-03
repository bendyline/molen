import {
  fbox,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  post: { slot: 'trim', graph: 'wood_vertical', roughness: 0.96 },
  door: { slot: 'door', graph: 'wood_vertical', roughness: 0.98 },
  timber: { slot: 'trim', graph: 'wood_plain', roughness: 0.97 },
  lime: { slot: 'wall', graph: 'plaster_lime', roughness: 0.98 },
  stone: { slot: 'foundation', graph: 'stone_drywall', roughness: 0.99 },
  tread: { slot: 'trim', graph: 'stone_granite', roughness: 0.98 },
  tile: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.98 },
  accent: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.97 },
};

const enamel = ['696e7d', '6e737e', '626c7b', '777d87', '69717f', '626a76'].map(rgb);
const edges = ['8f8e8c', 'a19c94', '85878b', '979592', '8d9092'].map(rgb);
const stone = ['a29a85', 'a8a18e', 'b4ad99', '9d9989', 'beb6a2', 'aba490'].map(rgb);
const plaster = rgb('b1a992');
const wood = rgb('573f31');
const red = rgb('8e5141');
const darkRed = rgb('694638');
const clay = rgb('9b604d');
const olive = rgb('565f49');
const sage = rgb('626d52');
const deepOlive = rgb('414738');
const green = rgb('515846');
const doorColor = rgb('605c44');
const paint = ['b5a17e', '8b5e4e', 'a48760', 'c5b393', '83735a', 'a27a58'].map(rgb);
const {
  axis,
  front,
  shape: { deck, roof, wall, stairs },
} = site;
const D = deck.top;
const P = (u, y, v) => [u * axis[0] + v * front[0], y, u * axis[1] + v * front[1]];
const F = { P };

function box(out, slot, a, b, y, h, v, w, color, bottom = false) {
  fbox(out, slot, F, a, b, y, h, v, w, color, { bottom });
}
function face(out, slot, points, color, direction) {
  const [a, b, c, d] = points.map((p) => P(...p));
  const x = b.map((n, i) => n - a[i]),
    y = c.map((n, i) => n - a[i]);
  const normal = [x[1] * y[2] - x[2] * y[1], x[2] * y[0] - x[0] * y[2], x[0] * y[1] - x[1] * y[0]];
  const desired = P(...direction);
  const flip = normal.reduce((sum, n, i) => sum + n * desired[i], 0) < 0;
  if (d) quad4(out, slot, a, ...(flip ? [d, c, b] : [b, c, d]), color);
  else tri(out, slot, a, ...(flip ? [c, b] : [b, c]), color);
}

function thresholds(out, level) {
  box(out, 'stone', deck.left, deck.right, deck.bottom, D - 0.061, deck.back, deck.front, stone[0]);
  box(
    out,
    'tread',
    deck.left - 0.012,
    deck.right + 0.012,
    D - 0.062,
    D,
    deck.back - 0.015,
    deck.front + 0.015,
    stone[2],
  );
  if (level > 0) {
    for (const [i, v] of [-1.35, -0.81, -0.24, 0.31, 0.93, 1.47].entries())
      face(
        out,
        'tread',
        [
          [-1.495, D + 0.0015, v],
          [1.492, D + 0.0015, v],
          [1.492, D + 0.0015, v + 0.012],
          [-1.495, D + 0.0015, v + 0.009],
        ],
        stone[i],
        [0, 1, 0],
      );
  }
  for (const a of stairs) {
    const { ground, rise, side, u, half, front: toe, back: arrival, steps } = a;
    const low = ground - 0.212;
    for (let i = 0; i < steps; i++) {
      const t = toe + ((arrival - toe) * i) / steps;
      const v = toe + ((arrival - toe) * (i + 1)) / steps;
      const y = ground + ((rise - ground) * (i + 1)) / steps;
      const a0 = Math.min(t, v),
        a1 = Math.max(t, v);
      box(out, 'tread', u - half, u + half, low, y, a0, a1, stone[(i + 2) % stone.length]);
      if (level > 0 && side > 0) {
        box(
          out,
          'tread',
          u - half + 0.026,
          u + half - 0.025,
          y - 0.039,
          y + 0.004,
          t - 0.032,
          t + 0.001,
          stone[(i + 4) % stone.length],
        );
        const seam0 = u - 0.465 + 0.24 * Math.sin(i * 1.83),
          seam1 = u + 0.459 + 0.18 * Math.cos(i * 1.13);
        for (const seam of [seam0, seam1])
          face(
            out,
            'tread',
            [
              [seam, y + 0.002, a0 + 0.018],
              [seam + 0.009, y + 0.002, a0 + 0.019],
              [seam + 0.015, y + 0.002, a1 - 0.007],
              [seam + 0.004, y + 0.002, a1 - 0.007],
            ],
            stone[0],
            [0, 1, 0],
          );
      }
    }
    if (side < 0) continue;
    for (const sign of [-1, 1]) {
      const x = u + sign * half,
        z = x + sign * 0.117;
      const T = (v, h, k) => [k, h, v];
      const b0 = ground + 0.018,
        b1 = rise + 0.065;
      face(
        out,
        'tread',
        [T(toe, b0, x), T(toe, b0, z), T(arrival, b1, z), T(arrival, b1, x)],
        stone[1],
        [0, 1, 0],
      );
      face(
        out,
        'stone',
        [T(toe, low, z), T(arrival, low, z), T(arrival, b1, z), T(toe, b0, z)],
        stone[3],
        [sign, 0, 0],
      );
      face(
        out,
        'stone',
        [T(toe, low, x), T(arrival, low, x), T(arrival, b1, x), T(toe, b0, x)],
        stone[0],
        [-sign, 0, 0],
      );
      face(
        out,
        'tread',
        [T(toe, low, x), T(toe, low, z), T(toe, b0, z), T(toe, b0, x)],
        stone[3],
        [0, 0, 1],
      );
    }
  }
}

function joinedFrame(out, level) {
  for (const { side: s, v: joint } of wall.cheeks) {
    const u = s * 1.229;
    for (const v of [-1.236, 1.224]) {
      box(out, 'tread', u - 0.157, u + 0.157, D, D + 0.117, v - 0.169, v + 0.163, stone[2]);
      box(
        out,
        'post',
        u - 0.114,
        u + 0.115,
        D + 0.096,
        D + 2.355,
        v - 0.116,
        v + 0.115,
        v > 0 ? red : darkRed,
        true,
      );
      if (level > 0) {
        box(
          out,
          'post',
          u - 0.136,
          u + 0.136,
          D + 2.076,
          D + 2.361,
          v - 0.141,
          v + 0.14,
          clay,
          true,
        );
        box(
          out,
          'timber',
          u - 0.201,
          u + 0.201,
          D + 2.283,
          D + 2.423,
          v - 0.219,
          v + 0.219,
          olive,
          true,
        );
        box(
          out,
          'timber',
          u - 0.247,
          u + 0.247,
          D + 2.414,
          D + 2.53,
          v - 0.247,
          v + 0.247,
          sage,
          true,
        );
      }
    }
    const a = Math.min(u, s * 1.949),
      b = Math.max(u, s * 1.949);
    box(out, 'stone', a, b, -0.277, D + 0.125, joint - 0.103, joint + 0.105, stone[1]);
    box(out, 'lime', a, b, D + 0.124, D + 1.294, joint - 0.087, joint + 0.091, plaster);
    box(
      out,
      'timber',
      a - 0.012,
      b + 0.012,
      D + 1.288,
      D + 1.376,
      joint - 0.101,
      joint + 0.105,
      wood,
      true,
    );
    if (level > 0) {
      for (const [i, h] of [0.316, 0.55, 0.795, 1.04].entries()) {
        face(
          out,
          'stone',
          [
            [a + 0.007, D + h, joint + 0.092],
            [b - 0.007, D + h, joint + 0.092],
            [b - 0.01, D + h + 0.011, joint + 0.092],
            [a + 0.008, D + h + 0.013, joint + 0.092],
          ],
          stone[i],
          [0, 0, 1],
        );
        face(
          out,
          'stone',
          [
            [a + 0.011, D + h, joint - 0.088],
            [b - 0.009, D + h, joint - 0.088],
            [b - 0.012, D + h + 0.012, joint - 0.088],
            [a + 0.01, D + h + 0.014, joint - 0.088],
          ],
          stone[0],
          [0, 0, -1],
        );
      }
    }
    const leaf = s * 1.089;
    box(
      out,
      'door',
      leaf - 0.039,
      leaf + 0.039,
      D + 0.062,
      D + 2.031,
      -0.844,
      1.118,
      doorColor,
      true,
    );
    for (const h of [0.313, 1.076, 1.802])
      box(
        out,
        'timber',
        leaf - 0.064,
        leaf + 0.064,
        D + h - 0.039,
        D + h + 0.04,
        -0.833,
        1.103,
        h > 1.2 ? deepOlive : olive,
        true,
      );
    if (level > 0) {
      for (let i = 0; i < 9; i++) {
        const v = -0.756 + i * 0.201;
        face(
          out,
          'door',
          [
            [leaf - s * 0.0398, D + 0.117, v],
            [leaf - s * 0.0398, D + 0.118, v + 0.009],
            [leaf - s * 0.0398, D + 1.991, v + 0.008],
            [leaf - s * 0.0398, D + 1.991, v],
          ],
          green,
          [-s, 0, 0],
        );
      }
      for (const [i, h] of [0.431, 1.015, 1.751].entries()) {
        const v = 0.86 + i * 0.021;
        box(
          out,
          'accent',
          leaf - 0.047,
          leaf + 0.049,
          D + h,
          D + h + 0.061,
          v - 0.037,
          v + 0.033,
          deepOlive,
          true,
        );
      }
    }
    if (level > 0)
      box(out, 'timber', u - 0.136, u + 0.136, D + 2.159, D + 2.31, -1.48, 1.486, darkRed, true);
  }
  for (const v of [-1.226, 1.224]) {
    box(out, 'timber', -1.37, 1.367, D + wall.head, D + 2.31, v - 0.105, v + 0.108, darkRed, true);
    box(out, 'timber', -1.551, 1.553, D + 2.307, D + 2.47, v - 0.183, v + 0.186, olive, true);
    box(out, 'timber', -1.667, 1.661, D + 2.461, D + 2.573, v - 0.233, v + 0.231, deepOlive, true);
    if (level > 0) {
      for (const [i, h] of [2.229, 2.319, 2.413, 2.501].entries())
        box(
          out,
          'timber',
          -1.604,
          1.61,
          D + h - 0.014,
          D + h + 0.014,
          v - 0.248,
          v + 0.25,
          i % 2 ? sage : red,
          true,
        );
      for (const x of [-1.242, 0, 1.243]) {
        box(
          out,
          'timber',
          x - 0.098,
          x + 0.099,
          D + 2.384,
          D + 2.571,
          v - 0.289,
          v + 0.292,
          olive,
          true,
        );
        box(
          out,
          'timber',
          x - 0.159,
          x + 0.16,
          D + 2.543,
          D + 2.639,
          v - 0.313,
          v + 0.305,
          sage,
          true,
        );
      }
    }
  }
  box(out, 'timber', -1.653, 1.658, D + 2.322, D + 2.407, -1.46, 1.462, wood, true);
  if (level > 0) {
    const n = level === 1 ? 10 : level === 2 ? 18 : 24;
    for (let i = 0; i < n; i++) {
      const x = -1.596 + (3.18 * (i + 0.5)) / n;
      box(
        out,
        'timber',
        x - 0.022,
        x + 0.023,
        D + 2.291,
        D + 2.329,
        -1.457,
        1.46,
        i % 3 ? deepOlive : olive,
        true,
      );
    }
  }
}

function curvedRoof(out, level) {
  const { length, depth, eaves, ridge, endLift } = roof;
  const T = (u, t, s, h = 0) => [
    u * length,
    D +
      eaves +
      (ridge - eaves) * t * (0.42 + 0.58 * t) +
      endLift * Math.pow(Math.abs(u), 4) * (1 - 0.48 * t) +
      h,
    s * depth * (1 - t),
  ];
  const TS = level === 0 ? [0, 0.44, 1] : [0, 0.121, 0.265, 0.435, 0.63, 0.815, 1];
  const US =
    level === 0
      ? [-1, -0.57, 0, 0.57, 1]
      : [-1, -0.858, -0.651, -0.389, -0.163, 0, 0.167, 0.381, 0.658, 0.86, 1];
  for (const s of [-1, 1]) {
    for (const [j, t] of TS.slice(0, -1).entries()) {
      const k = TS[j + 1];
      for (const [i, u] of US.slice(0, -1).entries()) {
        const w = US[i + 1];
        face(
          out,
          'tile',
          [T(u, t, s), T(w, t, s), T(w, k, s), T(u, k, s)],
          enamel[(i + j * 7) % enamel.length],
          [0, 1, 0],
        );
      }
      const end = [T(s, t, -1), T(s, t, 1)];
      face(out, 'timber', [...end, T(s, k, 1), ...(k === 1 ? [] : [T(s, k, -1)])], darkRed, [
        s,
        0,
        0,
      ]);
    }
    for (const [i, u] of US.slice(0, -1).entries()) {
      const w = US[i + 1],
        a = T(u, 0, s, -0.092),
        b = T(w, 0, s, -0.092);
      face(out, 'tile', [T(u, 0, s), T(w, 0, s), b, a], enamel[(i + 1) % enamel.length], [0, 0, s]);
      const c = [u * 1.654, D + 2.324, s * 1.46],
        d = [w * 1.656, D + 2.324, s * 1.46];
      face(out, 'timber', [a, b, d, c], darkRed, [0, -1, 0]);
      face(
        out,
        'tile',
        [T(u, 0.91, s, -0.022), T(w, 0.91, s, -0.022), T(w, 1, s, 0.106), T(u, 1, s, 0.106)],
        enamel[(i + 2) % enamel.length],
        [0, 1, 0],
      );
    }
    const capBase = T(s, 0.91, 1, -0.022);
    face(out, 'tile', [T(s, 0.91, -1, -0.022), capBase, T(s, 1, 1, 0.106)], edges[0], [s, 0, 0]);
    const x = s * length;
    const edge = D + eaves + endLift;
    face(
      out,
      'timber',
      [
        [x, edge - 0.092, -depth],
        [x, edge - 0.092, depth],
        [x, edge, depth],
        [x, edge, -depth],
      ],
      darkRed,
      [s, 0, 0],
    );
    face(
      out,
      'timber',
      [
        [x, edge - 0.092, -depth],
        [x, edge - 0.092, depth],
        [s * 1.654, D + 2.324, 1.46],
        [s * 1.654, D + 2.324, -1.46],
      ],
      darkRed,
      [s, 0, 0],
    );
    if (level === 0) continue;
    const n = level === 1 ? 16 : level === 2 ? 27 : 36;
    const segments = level === 1 ? [0, 0.28, 0.59, 1] : TS;
    for (let i = 0; i < n; i++) {
      const u = -0.966 + (1.932 * (i + 0.5)) / n,
        w = level === 1 ? 0.017 : 0.013;
      const [x, y, v] = T(u, 0, s);
      for (const [j, t] of segments.slice(0, -1).entries()) {
        const k = segments[j + 1],
          h = (x, l) => T(x, l, s, 0.006),
          r = (x, l) => T(x, l, s, 0.039);
        face(
          out,
          'tile',
          [h(u - w, t), r(u, t), r(u, k), h(u - w, k)],
          enamel[(i + 1) % enamel.length],
          [0, 1, 0],
        );
        face(
          out,
          'tile',
          [r(u, t), h(u + w, t), h(u + w, k), r(u, k)],
          enamel[(i + 4) % enamel.length],
          [0, 1, 0],
        );
      }
      const r = level === 1 ? 0.068 : 0.056,
        nSides = level === 1 ? 5 : level === 2 ? 8 : 10;
      const disk = (a, r, h, d) => [x + r * Math.cos(a), y + h + r * Math.sin(a), s * d];
      for (let j = 0; j < nSides; j++) {
        const a = (2 * Math.PI * j) / nSides,
          b = (2 * Math.PI * (j + 1)) / nSides;
        face(
          out,
          'tile',
          [
            [x, y - 0.032, v + s * 0.008],
            disk(a, r, -0.032, depth + 0.008),
            disk(b, r, -0.032, depth + 0.008),
          ],
          edges[(i + 1) % edges.length],
          [0, 0, s],
        );
      }
    }
    const nRafters = level === 1 ? 13 : level === 2 ? 20 : 25;
    for (let i = 0; i < nRafters; i++) {
      const u = -0.937 + (1.874 * (i + 0.5)) / nRafters;
      const [x, y] = T(u, 0, s);
      const h = y - 0.259,
        z = depth - 0.097,
        k = s * z;
      const nSides = level === 1 ? 5 : 8;
      const disk = (a, r, h0, d) => [x + r * Math.cos(a), h + h0 + r * Math.sin(a), s * d];
      for (let j = 0; j < nSides; j++) {
        const a = (2 * Math.PI * j) / nSides,
          b = (2 * Math.PI * (j + 1)) / nSides;
        face(
          out,
          'timber',
          [[x, h, k], disk(a, 0.047, 0, z), disk(b, 0.047, 0, z)],
          paint[i % paint.length],
          [0, 0, s],
        );
        if (level > 1)
          face(
            out,
            'timber',
            [
              disk(a, 0.047, 0, z),
              disk(b, 0.047, 0, z),
              disk(b, 0.041, -0.22, 1.54),
              disk(a, 0.041, -0.22, 1.54),
            ],
            i % 2 ? olive : red,
            [0, -1, 0],
          );
      }
      if (level > 1) {
        const cy = h + 0.003;
        face(
          out,
          'accent',
          [
            [x - 0.023, cy, k + s * 0.002],
            [x, cy - 0.029, k + s * 0.002],
            [x + 0.026, cy, k + s * 0.002],
            [x, cy + 0.029, k + s * 0.002],
          ],
          i % 2 ? clay : paint[3],
          [0, 0, s],
        );
      }
    }
  }
}
function build(out, level) {
  thresholds(out, level);
  joinedFrame(out, level);
  curvedRoof(out, level);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
