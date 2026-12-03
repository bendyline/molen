import {
  fbox,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  post: { slot: 'trim', graph: 'wood_vertical', roughness: 0.97 },
  board: { slot: 'door', graph: 'wood_vertical', roughness: 0.96 },
  timber: { slot: 'trim', graph: 'wood_plain', roughness: 0.97 },
  stone: { slot: 'foundation', graph: 'stone_drywall', roughness: 0.98 },
  tread: { slot: 'trim', graph: 'stone_granite', roughness: 0.98 },
  tile: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.96 },
  paint: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.95 },
};
const tile = ['586775', '65747f', '637481', '6c7b87', '5b6b75', '78838c'].map(rgb);
const stone = ['92907e', 'b2ae9f', 'bdb9a9', 'a8a596', 'aba895'].map(rgb);
const russet = rgb('8e6150'),
  wood = rgb('75604d'),
  grayWood = rgb('8a745e'),
  shadow = rgb('533d31');
const accent = rgb('ad9978'),
  pale = rgb('abb2b3'),
  ridgeDark = rgb('46525b');
const {
  axis,
  front,
  shape: { floor, roof, passage, stairs },
} = site;
const P = (u, y, v) => [u * axis[0] + v * front[0], y, u * axis[1] + v * front[1]];
const F = { P },
  D = floor.top;
const box = (out, slot, a, b, y, h, v, w, c, bottom = false) =>
  fbox(out, slot, F, a, b, y, h, v, w, c, { bottom });
function face(out, slot, coords, c, direction) {
  const [a, b, r, d] = coords.map((row) => P(...row));
  const s = b.map((n, i) => n - a[i]),
    t = r.map((n, i) => n - a[i]);
  const n = [s[1] * t[2] - s[2] * t[1], s[2] * t[0] - s[0] * t[2], s[0] * t[1] - s[1] * t[0]],
    m = P(...direction);
  const invert = n.reduce((sum, v, i) => sum + v * m[i], 0) < 0;
  if (d) quad4(out, slot, a, ...(invert ? [d, r, b] : [b, r, d]), c);
  else tri(out, slot, a, ...(invert ? [r, b] : [b, r]), c);
}

function steps(out, level) {
  box(out, 'stone', -floor.half, floor.half, floor.bottom, D, floor.back, floor.front, stone[0]);
  box(
    out,
    'tread',
    -floor.half - 0.012,
    floor.half + 0.013,
    D - 0.068,
    D + 0.005,
    floor.back - 0.013,
    floor.front + 0.012,
    stone[2],
  );
  for (const a of stairs)
    for (let i = 0; i < a.steps; i++) {
      const start = a.tip + ((a.join - a.tip) * i) / a.steps;
      const end = a.tip + ((a.join - a.tip) * (i + 1)) / a.steps;
      const y = a.ground + ((a.top - a.ground) * (i + 1)) / a.steps;
      box(
        out,
        'tread',
        a.center - a.half,
        a.center + a.half,
        a.ground - 0.101,
        y,
        Math.min(start, end) - 0.008,
        Math.max(start, end) + 0.008,
        stone[(i + 1) % stone.length],
      );
      if (level > 1) {
        const v = (start + end) / 2;
        face(
          out,
          'tread',
          [
            [a.center - 0.009, y + 0.004, v - 0.07],
            [a.center + 0.007, y + 0.004, v - 0.07],
            [a.center + 0.009, y + 0.004, v + 0.068],
            [a.center - 0.008, y + 0.004, v + 0.068],
          ],
          stone[3],
          [0, 1, 0],
        );
      }
    }
  if (level > 0)
    for (let i = 0; i < 4; i++) {
      const a = -floor.half + (2 * floor.half * i) / 4,
        b = -floor.half + (2 * floor.half * (i + 1)) / 4;
      face(
        out,
        'tread',
        [
          [a + 0.008, D + 0.007, -0.51],
          [b - 0.01, D + 0.007, -0.51],
          [b - 0.008, D + 0.007, 0.534],
          [a + 0.009, D + 0.007, 0.534],
        ],
        stone[(i + 1) % stone.length],
        [0, 1, 0],
      );
    }
}

function frame(out, level) {
  const { postX, postDepth, postHalf, head } = passage;
  for (const s of [-1, 1]) {
    for (const v of [-postDepth, postDepth]) {
      const u = s * postX;
      box(out, 'tread', u - 0.108, u + 0.109, D + 0.007, D + 0.109, v - 0.103, v + 0.108, stone[2]);
      box(
        out,
        'post',
        u - postHalf,
        u + postHalf,
        D + 0.093,
        D + head + 0.043,
        v - 0.076,
        v + 0.077,
        s > 0 ? russet : wood,
        true,
      );
      if (level > 1) {
        for (const a of [-1, 1]) {
          const z = v + a * 0.081;
          face(
            out,
            'post',
            [
              [u - 0.045, D + 0.117, z],
              [u - 0.024, D + 0.117, z],
              [u - 0.011, D + 0.33, z],
              [u - 0.029, D + 0.379, z],
            ],
            grayWood,
            [0, 0, a],
          );
        }
      }
    }
    const u = s * postX;
    box(
      out,
      'timber',
      u - 0.096,
      u + 0.096,
      D + head - 0.016,
      D + head + 0.142,
      -postDepth - 0.093,
      postDepth + 0.093,
      shadow,
      true,
    );
    if (level > 0) {
      const leaf = u + s * 0.086;
      box(
        out,
        'board',
        leaf - 0.028,
        leaf + 0.029,
        D + 0.098,
        D + 1.721,
        -0.273,
        0.179,
        wood,
        true,
      );
      for (const y of [0.411, 1.372])
        box(
          out,
          'timber',
          leaf - 0.039,
          leaf + 0.04,
          D + y,
          D + y + 0.049,
          -0.294,
          0.177,
          shadow,
          true,
        );
    }
  }
  for (const s of [-1, 1]) {
    box(
      out,
      'timber',
      -0.707,
      0.707,
      D + head - 0.013,
      D + head + 0.154,
      s * 0.419 - 0.074,
      s * 0.419 + 0.075,
      wood,
      true,
    );
    if (level > 0) {
      for (const x of [-0.478, 0.478])
        box(
          out,
          'timber',
          x - 0.091,
          x + 0.091,
          D + head - 0.039,
          D + head + 0.172,
          s * 0.415 - 0.101,
          s * 0.415 + 0.102,
          russet,
          true,
        );
    }
  }
  box(
    out,
    'timber',
    -0.699,
    0.699,
    D + head + 0.105,
    D + head + 0.174,
    -0.458,
    0.458,
    shadow,
    true,
  );
  if (level > 1)
    for (const x of [-0.494, -0.269, -0.036, 0.191, 0.414])
      box(
        out,
        'timber',
        x - 0.018,
        x + 0.018,
        D + head + 0.073,
        D + head + 0.109,
        -0.415,
        0.421,
        wood,
        true,
      );
  if (level > 1)
    box(
      out,
      'paint',
      -0.082,
      0.083,
      D + head + 0.021,
      D + head + 0.052,
      0.498,
      0.505,
      accent,
      true,
    );
}

function roofGeometry(out, level) {
  const { length, depth, eaves, ridge, endLift } = roof;
  const T = (u, t, s, h = 0) => [
    u * (length - 0.012 * t),
    D +
      eaves +
      (ridge - eaves) * t * (0.469 + 0.531 * t) +
      endLift * Math.pow(Math.abs(u), 4) * (1 - 0.6 * t) +
      h,
    s * depth * (1 - t),
  ];
  const us = level === 0 ? [-1, -0.6, 0, 0.6, 1] : [-1, -0.778, -0.459, 0, 0.459, 0.778, 1];
  const ts = level === 0 ? [0, 0.48, 1] : [0, 0.127, 0.301, 0.503, 0.716, 0.86, 1];
  for (const s of [-1, 1]) {
    for (const [j, t] of ts.slice(0, -1).entries())
      for (const [i, u] of us.slice(0, -1).entries()) {
        const v = ts[j + 1],
          w = us[i + 1];
        face(
          out,
          'tile',
          [T(u, t, s), T(w, t, s), T(w, v, s), T(u, v, s)],
          tile[(i + j) % tile.length],
          [0, 1, 0],
        );
      }
    for (const [i, a] of us.slice(0, -1).entries()) {
      const b = us[i + 1],
        p = T(a, 0, s, -0.11),
        q = T(b, 0, s, -0.11);
      face(out, 'tile', [T(a, 0, s), T(b, 0, s), T(b, 0, s, -0.049), T(a, 0, s, -0.049)], tile[1], [
        0,
        0,
        s,
      ]);
      face(out, 'timber', [T(a, 0, s, -0.049), T(b, 0, s, -0.049), q, p], wood, [0, 0, s]);
      face(
        out,
        'timber',
        [
          p,
          q,
          [q[0] * 0.82, D + passage.head + 0.106, s * 0.436],
          [p[0] * 0.82, D + passage.head + 0.106, s * 0.436],
        ],
        shadow,
        [0, -1, 0],
      );
      face(
        out,
        'tile',
        [T(a, 0.91, s, -0.006), T(b, 0.91, s, -0.006), T(b, 1, s, 0.065), T(a, 1, s, 0.065)],
        tile[(i + 3) % tile.length],
        [0, 1, 0],
      );
      if (level > 0)
        face(
          out,
          'tile',
          [T(a, 0.97, s, 0.028), T(b, 0.97, s, 0.028), T(b, 1, s, 0.101), T(a, 1, s, 0.101)],
          ridgeDark,
          [0, 1, 0],
        );
    }
    const count = level === 0 ? 0 : level === 1 ? 11 : level === 2 ? 16 : 21;
    const seg = level === 1 ? [0, 0.367, 0.714, 1] : ts;
    for (let j = 0; j < count; j++) {
      const u = -0.978 + (1.956 * (j + 0.5)) / count,
        w = level === 1 ? 0.034 : 0.021;
      for (const [i, t] of seg.slice(0, -1).entries()) {
        const v = seg[i + 1];
        face(
          out,
          'tile',
          [T(u - w, t, s, 0.004), T(u, t, s, 0.024), T(u, v, s, 0.024), T(u - w, v, s, 0.004)],
          tile[(j + 1) % tile.length],
          [0, 1, 0],
        );
        face(
          out,
          'tile',
          [T(u, t, s, 0.024), T(u + w, t, s, 0.004), T(u + w, v, s, 0.004), T(u, v, s, 0.024)],
          tile[(j + 3) % tile.length],
          [0, 1, 0],
        );
      }
      const [x, y, v] = T(u, 0, s),
        n = level === 1 ? 5 : 8;
      const pt = (i, r, h, z) => [
        x + r * Math.cos((2 * Math.PI * i) / n),
        y + h + r * Math.sin((2 * Math.PI * i) / n),
        z,
      ];
      for (let i = 0; i < n; i++)
        face(
          out,
          'tile',
          [
            [x, y - 0.012, v + s * 0.005],
            pt(i, 0.044, -0.012, v + s * 0.005),
            pt(i + 1, 0.044, -0.012, v + s * 0.005),
          ],
          i % 3 ? pale : tile[j % tile.length],
          [0, 0, s],
        );
      if (level > 1 && j % 2 === 0) {
        face(
          out,
          'timber',
          [
            [x - 0.024, y - 0.118, v - s * 0.006],
            [x + 0.024, y - 0.118, v - s * 0.006],
            [x * 0.8 + 0.022, D + passage.head + 0.089, s * 0.416],
            [x * 0.8 - 0.022, D + passage.head + 0.089, s * 0.416],
          ],
          grayWood,
          [0, -1, 0],
        );
      }
    }
  }
  for (const s of [-1, 1]) {
    const n = level === 0 ? 4 : 10;
    for (let i = 0; i < n; i++) {
      const a = -1 + (2 * i) / n,
        b = -1 + (2 * (i + 1)) / n;
      const E = (q, h) => T(s, 1 - Math.abs(q), q < 0 ? -1 : 1, h);
      const p = E(a, -0.045),
        q = E(b, -0.045);
      face(out, 'tile', [p, q, E(b, -0.003), E(a, -0.003)], tile[i % tile.length], [s, 0, 0]);
      face(
        out,
        'board',
        [
          p,
          q,
          [q[0] * 0.902, D + passage.head + 0.089, q[2] * 0.677],
          [p[0] * 0.902, D + passage.head + 0.089, p[2] * 0.677],
        ],
        i % 3 ? russet : shadow,
        [s, 0, 0],
      );
    }
  }
}
function build(out, level) {
  steps(out, level);
  frame(out, level);
  roofGeometry(out, level);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
