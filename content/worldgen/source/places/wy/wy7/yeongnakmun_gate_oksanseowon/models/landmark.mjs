import {
  fbox,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  post: { slot: 'trim', graph: 'wood_vertical', roughness: 0.95 },
  plank: { slot: 'door', graph: 'wood_vertical', roughness: 0.95 },
  timber: { slot: 'trim', graph: 'wood_plain', roughness: 0.96 },
  rock: { slot: 'foundation', graph: 'stone_drywall', roughness: 0.99 },
  stone: { slot: 'trim', graph: 'stone_granite', roughness: 0.98 },
  tile: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.96 },
  plaster: { slot: 'wall', graph: 'plaster_lime', roughness: 0.98 },
  shade: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.98 },
};
const { axis, front, shape } = site;
const P = (u, y, v) => [u * axis[0] + v * front[0], y, u * axis[1] + v * front[1]];
const light = rgb('d0c4a7');
const timber = rgb('9b5250');
const dark = rgb('694037');
const black = rgb('3d3930');
const stone = rgb('ae9e80');
const tile = ['596675', '616d7c', '666e7c', '646d76', '636b79', '5f6977'].map(rgb);
const postsPaint = ['ad5b52', 'a25b55', 'aa554d', 'a05047', 'ad5b56'].map(rgb);
function box(out, F, slot, a, b, y, z, v, w, c, bottom = false) {
  if (b - a < 0.006 || z - y < 0.006 || w - v < 0.006) return;
  fbox(out, slot, F, a, b, y, z, v, w, c, { bottom });
}
function face(out, slot, ps, tone, normal) {
  const [a, b, c] = ps;
  const u = b.map((v, i) => v - a[i]),
    v = c.map((x, i) => x - a[i]);
  const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
  const flip = n.reduce((s, x, i) => s + x * normal[i], 0) < 0;
  if (ps.length === 3) tri(out, slot, a, ...(flip ? [c, b] : [b, c]), tone);
  else quad4(out, slot, a, ...(flip ? [ps[3], c, b] : [b, c, ps[3]]), tone);
}
function slope(F, u, t, side) {
  const lift = F.mode === 'gate' ? 0.187 : F.mode === 'front' ? 0.233 : 0.038;
  const y =
    F.eaves +
    (F.ridge - F.eaves) * t * (0.49 + 0.51 * t) +
    lift * Math.pow(Math.abs(u), 4) * (1 - 0.44 * t);
  return [u * (F.L - F.hip * t), y, side * F.W * (1 - t)];
}
function roof(out, F, level) {
  const { L, W, eaves, mode } = F;
  const ts = level === 0 ? [0, 0.415, 1] : [0, 0.241, 0.514, 0.762, 1];
  const xs =
    level === 0 ? [-1, -0.577, 0.577, 1] : [-1, -0.875, -0.632, -0.31, 0.31, 0.632, 0.875, 1];
  const A = (x, t, s) => F.P(...slope(F, x, t, s));
  for (const side of [-1, 1]) {
    for (const [i, t] of ts.slice(0, -1).entries()) {
      const b = ts[i + 1];
      for (const [j, x] of xs.slice(0, -1).entries()) {
        const y = xs[j + 1];
        face(
          out,
          'tile',
          [A(x, t, side), A(y, t, side), A(y, b, side), A(x, b, side)],
          tile[(i + j) % tile.length],
          [0, 1, 0],
        );
      }
    }
    for (const [i, x] of xs.slice(0, -1).entries()) {
      const [a, y, b] = slope(F, x, 0, side),
        [c, w, d] = slope(F, xs[i + 1], 0, side);
      if (level > 1) {
        face(
          out,
          'timber',
          [
            F.P(a, y - 0.042, b),
            F.P(c, w - 0.042, d),
            F.P(c, w - 0.151, d * 0.983),
            F.P(a, y - 0.151, b * 0.983),
          ],
          timber,
          F.V(0, side),
        );
      }
      if (level > 1)
        face(
          out,
          'tile',
          [F.P(a, y, b), F.P(c, w, d), F.P(c, w - 0.052, d), F.P(a, y - 0.052, b)],
          tile[2],
          F.V(0, side),
        );
      face(
        out,
        'timber',
        [
          F.P(a, y - 0.041, b),
          F.P(c, w - 0.041, d),
          F.P(c, w - 0.171, d * 0.92),
          F.P(a, y - 0.171, b * 0.92),
        ],
        dark,
        [0, -1, 0],
      );
    }
  }
  for (const side of [-1, 1]) {
    for (const [i, t] of ts.slice(0, -1).entries()) {
      const b = ts[i + 1];
      const vertices = [A(side, t, -1), A(side, t, 1), A(side, b, 1)];
      if (b !== 1) vertices.push(A(side, b, -1));
      const gable = mode === 'gate';
      face(
        out,
        gable ? 'plank' : 'tile',
        vertices,
        gable ? postsPaint[(i + 3) % postsPaint.length] : tile[1],
        gable ? F.V(side, 0) : [0, 1, 0],
      );
      if (level > 1) {
        const lining = vertices.map(([u, y, v]) => [u, y - 0.048, v]);
        face(out, 'timber', lining, dark, gable ? F.V(-side, 0) : [0, -1, 0]);
        if (gable)
          for (const [j, point] of vertices.entries()) {
            const next = (j + 1) % vertices.length;
            face(
              out,
              'tile',
              [point, vertices[next], lining[next], lining[j]],
              tile[1],
              F.V(side, 0),
            );
          }
      }
      if (gable) {
        for (const edge of [-1, 1]) {
          const rim = (u, y, d) => F.P(u * side, y, d);
          const [a, y, d] = slope(F, 1, t, edge),
            [c, z, f] = slope(F, 1, b, edge);
          face(
            out,
            'tile',
            [
              rim(a, y + 0.032, d),
              rim(c, z + 0.032, f),
              rim(c + 0.015, z - 0.113, f),
              rim(a + 0.015, y - 0.113, d),
            ],
            tile[1],
            F.V(side, 0),
          );
        }
      }
    }
    if (mode !== 'gate') continue;
    const [a, y] = slope(F, side, 0, 1),
      [b, z] = slope(F, side, 1, 1);
    const X = a * 0.925;
    for (const d of [-1, 1]) {
      const rim = F.P(X, y - 0.14, d * W * 0.91),
        peak = F.P(b * 0.956, z - 0.194, 0);
      face(
        out,
        'plank',
        [F.P(X, eaves - 0.35, 0), F.P(X, eaves - 0.35, d * W * 0.91), rim, peak],
        dark,
        F.V(side, 0),
      );
    }
  }
  const edge = 0.105,
    Lr = L - F.hip;
  for (const [i, x] of xs.slice(0, -1).entries()) {
    const q = xs[i + 1];
    const cap = (u, h, d) => F.P(u * (Lr + 0.041), slope(F, u, 1, 1)[1] + h, d);
    for (const s of [-1, 1])
      face(
        out,
        'tile',
        [
          cap(x, -0.052, s * edge),
          cap(q, -0.052, s * edge),
          cap(q, 0.122, s * edge),
          cap(x, 0.122, s * edge),
        ],
        tile[1],
        F.V(0, s),
      );
    face(
      out,
      'tile',
      [cap(x, 0.122, -edge), cap(q, 0.122, -edge), cap(q, 0.122, edge), cap(x, 0.122, edge)],
      tile[1],
      [0, 1, 0],
    );
  }
  box(
    out,
    F,
    'timber',
    -L + 0.061,
    L - 0.061,
    eaves - 0.175,
    eaves - 0.146,
    -W * 0.943,
    W * 0.943,
    dark,
    true,
  );
}
function rolls(out, F, level) {
  const { L, W, mode } = F;
  if (level === 0 || (level === 1 && mode !== 'gate')) return;
  const n = Math.ceil((2 * L) / [1, 1.35, 0.51, 0.281][level]);
  for (const s of [-1, 1]) {
    for (let i = 1; i < n; i++) {
      const x = (2 * i) / n - 1,
        [u, y, v] = slope(F, x, 0, s);
      const a = Math.min(v * 0.735, v * 0.965),
        b = Math.max(v * 0.735, v * 0.965);
      box(out, F, 'timber', u - 0.07, u + 0.07, y - 0.17, y - 0.04, a, b, timber, true);
      if (level < 2) continue;
      const stops = level === 2 ? [0, 0.35, 0.666, 0.948] : [0, 0.226, 0.492, 0.749, 0.947];
      const ridge = (t, d, h) => {
        const [a, b, c] = slope(F, x, t, s);
        return F.P(a + d, b + h, c);
      };
      for (const [j, t] of stops.slice(0, -1).entries()) {
        const r = stops[j + 1];
        for (const [x1, y1] of [
          [-0.051, 0],
          [0, 0.051],
        ]) {
          face(
            out,
            'tile',
            [
              ridge(t, x1, x1 === 0 ? 0.052 : 0.015),
              ridge(t, y1, y1 === 0 ? 0.052 : 0.015),
              ridge(r, y1, y1 === 0 ? 0.052 : 0.015),
              ridge(r, x1, x1 === 0 ? 0.052 : 0.015),
            ],
            tile[(i + 2) % tile.length],
            [0, 1, 0],
          );
        }
      }
      if (level === 3 && mode === 'gate' && s === 1) {
        const rimW = 0.069,
          center = y - 0.033,
          normal = F.V(0, s);
        for (let j = 0; j < 7; j++) {
          const a = (j * 2 * Math.PI) / 7,
            b = ((j + 1) * 2 * Math.PI) / 7;
          face(
            out,
            'stone',
            [
              F.P(u, center, W - 0.006),
              F.P(u + Math.cos(a) * rimW, center + Math.sin(a) * rimW, W - 0.006),
              F.P(u + Math.cos(b) * rimW, center + Math.sin(b) * rimW, W - 0.006),
            ],
            light,
            normal,
          );
        }
      }
    }
  }
}
const { roof: form, deck, piers, stairs, posts, passage } = shape;
const direct = { P, V: (u, v) => P(u, 0, v) };
const green = ['5c8d77', '5d9786', '5a8575', '649587', '507665'].map(rgb);
const cedar = ['704b3e', '745041', '69483d', '735142', '6b493d'].map(rgb);
const ochre = rgb('c29f64'),
  mint = rgb('87a697'),
  salmon = rgb('a46452');
const shadows = rgb('443b33'),
  cream = rgb('dbc089'),
  terra = rgb('ad7154');
function column(out, u, v, seed, level) {
  const { y } = deck,
    head = form.eaves - 0.152,
    rad = 0.145 + (seed % 3) * 0.004;
  box(out, direct, 'stone', u - 0.248, u + 0.251, y - 0.097, y + 0.07, v - 0.204, v + 0.207, stone);
  const n = level === 0 ? 4 : level === 1 ? 6 : 9;
  const at = (i, h, w) =>
    P(u + Math.cos((i * 2 * Math.PI) / n) * w, h, v + Math.sin((i * 2 * Math.PI) / n) * w);
  for (let i = 0; i < n; i++) {
    const a = ((i + 0.5) * 2 * Math.PI) / n;
    face(
      out,
      'post',
      [
        at(i, y + 0.051, rad * 1.015),
        at(i + 1, y + 0.051, rad * 1.015),
        at(i + 1, head, rad * 0.942),
        at(i, head, rad * 0.942),
      ],
      postsPaint[seed % postsPaint.length],
      P(Math.cos(a), 0, Math.sin(a)),
    );
  }
}
function landings(out, level) {
  const { y, uMin, uMax, vMin, vMax, foundation } = deck;
  box(out, direct, 'rock', uMin, uMax, foundation, y - 0.061, vMin, vMax, stone);
  box(
    out,
    direct,
    'stone',
    uMin - 0.017,
    uMax + 0.017,
    y - 0.093,
    y,
    vMin - 0.027,
    vMax + 0.019,
    light,
  );
  for (const [k, row] of stairs.entries()) {
    const n = level === 0 ? 2 : k === 2 ? 4 : 5;
    for (let i = 0; i < n; i++) {
      const a = row.outer + ((row.inner - row.outer) * i) / n,
        b = row.outer + ((row.inner - row.outer) * (i + 1)) / n;
      const t = row.ground + ((row.top - row.ground) * (i + 1)) / n;
      const u = row.half - (level > 1 && i % 2 === 1 ? 0.032 : 0);
      box(
        out,
        direct,
        'rock',
        row.u - u,
        row.u + u,
        row.ground - 0.225,
        t - 0.048,
        Math.min(a, b) - 0.027,
        Math.max(a, b) + 0.027,
        stone,
      );
      box(
        out,
        direct,
        'stone',
        row.u - u - 0.014,
        row.u + u + 0.012,
        t - 0.071,
        t,
        Math.min(a, b) - 0.032,
        Math.max(a, b) + 0.032,
        i % 2 === 0 ? light : stone,
      );
    }
  }
  if (level < 2) return;
  for (const side of [-1, 1]) {
    const front = side > 0 ? vMax : vMin;
    for (let row = 0; row < 3; row++) {
      const count = 17 + row;
      for (let i = 0; i < count; i++) {
        const w = (uMax - uMin) / count;
        const a = uMin + 0.02 + w * (i + (row === 1 && i > 0 ? 0.19 : 0)),
          b = Math.min(uMax, a + w * 0.94);
        const n = (i * 11 + row * 3) % 7;
        const uy = y - 0.317 - row * 0.241 + n * 0.008;
        const v = front + 0.012 * side;
        const pt = [
          [a + 0.075, uy - 0.071, v],
          [b - 0.04, uy - 0.078, v],
          [b, uy + 0.023, v],
          [b - 0.068, uy + 0.143, v],
          [a + 0.101, uy + 0.164, v],
          [a, uy + 0.057, v],
        ];
        const p = P((a + b) / 2, uy + 0.048, v + side * (0.035 + n * 0.005));
        const tone = [stone, light, rgb('9e8e75')][n % 3];
        for (let j = 0; j < pt.length; j++)
          face(out, 'rock', [p, P(...pt[j]), P(...pt[(j + 1) % pt.length])], tone, P(0, 0, side));
      }
    }
  }
}
function swirl(out, u, y, r, v, level) {
  const n = level === 1 ? 8 : level === 2 ? 14 : 24;
  const arc = (c, y, r, first, theta, tone, d) => {
    for (let i = 0; i < n; i++) {
      const a = first + (theta * i) / n,
        b = first + (theta * (i + 1)) / n;
      face(
        out,
        'shade',
        [
          P(c, y, d),
          P(c + Math.cos(a) * r, y + Math.sin(a) * r, d),
          P(c + Math.cos(b) * r, y + Math.sin(b) * r, d),
        ],
        tone,
        P(0, 0, 1),
      );
    }
  };
  arc(u, y, r, 0, 2 * Math.PI, terra, v);
  arc(u, y, r, 0, Math.PI, cream, v + 0.0025);
  arc(u - r * 0.5, y, r * 0.5, Math.PI, Math.PI, cream, v + 0.0045);
  arc(u + r * 0.5, y, r * 0.5, 0, Math.PI, terra, v + 0.0045);
  if (level < 2) return;
  arc(u - r * 0.44, y - 0.044, r * 0.151, 0, 2 * Math.PI, shadows, v + 0.006);
}
function shutter(out, l, r, y, head, v, i, level) {
  const mid = (l + r) / 2;
  const om = [l, mid + 0.015],
    hi = [mid - 0.015, r];
  for (const [j, [a, b]] of [om, hi].entries()) {
    if (j === 0)
      box(out, direct, 'plank', a, b - 0.018, y, head, v - 0.108, v + 0.034, cedar[i * 2]);
    else box(out, direct, 'plank', a + 0.022, b, y, head, v - 0.111, v + 0.036, cedar[i * 2 + 1]);
    if (level < 1) continue;
    for (const t of [y + 0.137, head - 0.16]) {
      const x = j === 0 ? b - 0.039 : a + 0.044;
      box(
        out,
        direct,
        'timber',
        a + 0.038,
        b - 0.046,
        t - 0.043,
        t + 0.043,
        v + 0.028,
        v + 0.072,
        cedar[4],
        true,
      );
      box(
        out,
        direct,
        'timber',
        x - 0.026,
        x + 0.025,
        t - 0.077,
        t + 0.077,
        v + 0.071,
        v + 0.103,
        shadows,
      );
    }
  }
  if (level > 0) swirl(out, mid, y + (head - y) * 0.527, i === 0 ? 0.155 : 0.247, v + 0.046, level);
}
function doors(out, level) {
  const y = deck.y + 0.013,
    head = passage.ceiling,
    v = 0.127,
    thick = 0.097;
  for (const [i, u] of piers.slice(0, -1).entries()) {
    const end = piers[i + 1],
      c = (u + end) / 2,
      x0 = c - 0.591,
      x1 = c + 0.592;
    for (const [a, b] of [
      [u + 0.126, x0],
      [x1, end - 0.124],
    ]) {
      box(out, direct, 'plank', a, b, y, head, v - thick, v + thick, green[(i + 1) % green.length]);
      if (level > 0) {
        box(out, direct, 'timber', a, b, y + 0.681, y + 0.765, v - 0.111, v + 0.113, timber);
        box(
          out,
          direct,
          'timber',
          b - 0.041,
          b + 0.042,
          y + 0.029,
          head,
          v - 0.14,
          v + 0.135,
          postsPaint[i],
        );
      }
    }
    box(
      out,
      direct,
      'timber',
      x0 - 0.061,
      x1 + 0.05,
      head - 0.047,
      head + 0.093,
      v - 0.123,
      v + 0.13,
      timber,
    );
    if (i === 2) {
      if (level > 0) {
        box(
          out,
          direct,
          'plank',
          x1 - 0.03,
          x1 + 0.042,
          y,
          head - 0.15,
          v - 0.59,
          v - 0.052,
          green[3],
        );
        box(
          out,
          direct,
          'plank',
          x0 - 0.032,
          x0 + 0.023,
          y,
          head - 0.151,
          v - 0.481,
          v - 0.084,
          green[1],
        );
        for (const x of [x0 + 0.012, x1 + 0.086]) {
          box(
            out,
            direct,
            'timber',
            x - 0.048,
            x + 0.051,
            y,
            head - 0.027,
            v - 0.039,
            v + 0.127,
            timber,
          );
          box(
            out,
            direct,
            'timber',
            x - 0.055,
            x + 0.061,
            y + 0.748,
            y + 0.815,
            v - 0.558,
            v - 0.032,
            postsPaint[i],
          );
        }
      }
      continue;
    }
    shutter(out, x0, x1, y, head - 0.065, v, i, level);
  }
}
const title = [
  [
    [0.16, 0.88, 0.16, 0.14],
    [0.16, 0.87, 0.45, 0.87],
    [0.45, 0.86, 0.45, 0.52],
    [0.17, 0.69, 0.45, 0.69],
    [0.17, 0.53, 0.45, 0.53],
    [0.56, 0.86, 0.88, 0.86],
    [0.56, 0.86, 0.56, 0.52],
    [0.56, 0.68, 0.88, 0.68],
    [0.56, 0.52, 0.88, 0.52],
    [0.88, 0.86, 0.88, 0.15],
    [0.88, 0.15, 0.76, 0.17],
  ],
  [
    [0.38, 0.88, 0.64, 0.88],
    [0.37, 0.88, 0.37, 0.56],
    [0.64, 0.87, 0.64, 0.56],
    [0.39, 0.72, 0.63, 0.72],
    [0.39, 0.57, 0.63, 0.57],
    [0.14, 0.78, 0.28, 0.85],
    [0.27, 0.79, 0.14, 0.59],
    [0.14, 0.59, 0.31, 0.61],
    [0.13, 0.55, 0.12, 0.44],
    [0.28, 0.55, 0.31, 0.44],
    [0.76, 0.83, 0.91, 0.89],
    [0.9, 0.81, 0.72, 0.6],
    [0.73, 0.6, 0.91, 0.62],
    [0.75, 0.56, 0.73, 0.44],
    [0.88, 0.55, 0.9, 0.44],
    [0.47, 0.52, 0.48, 0.12],
    [0.13, 0.35, 0.91, 0.35],
    [0.47, 0.34, 0.18, 0.14],
    [0.49, 0.34, 0.86, 0.13],
  ],
  [
    [0.43, 0.89, 0.56, 0.8],
    [0.14, 0.73, 0.89, 0.73],
    [0.41, 0.72, 0.39, 0.45],
    [0.39, 0.45, 0.29, 0.14],
    [0.58, 0.73, 0.56, 0.13],
    [0.29, 0.59, 0.13, 0.28],
    [0.72, 0.6, 0.87, 0.28],
    [0.57, 0.14, 0.47, 0.16],
  ],
];
function plaque(out, level) {
  const y = 2.696,
    v = 1.655,
    w = 0.705;
  box(
    out,
    direct,
    'timber',
    -w - 0.056,
    w + 0.056,
    y - 0.039,
    y + 0.348,
    v - 0.451,
    v + 0.014,
    postsPaint[1],
  );
  box(out, direct, 'shade', -w, w, y, y + 0.31, v + 0.012, v + 0.026, shadows);
  if (level < 2) return;
  for (const [i, line] of title.entries()) {
    const f = -w + 0.023 + (2 * w * i) / 3,
      width = (2 * w) / 3 - 0.043;
    for (const [a, b, c, d] of line) {
      const x = f + a * width,
        u = f + c * width,
        g = y + 0.03 + b * 0.248,
        h = y + 0.03 + d * 0.248;
      const m = 0.0085 / Math.hypot(u - x, h - g),
        dx = (u - x) * m,
        dy = (h - g) * m,
        z = v + 0.03;
      face(
        out,
        'shade',
        [P(x - dy, g + dx, z), P(u - dy, h + dx, z), P(u + dy, h - dx, z), P(x + dy, g - dx, z)],
        cream,
        P(0, 0, 1),
      );
    }
  }
}
function bracketwork(out, level) {
  for (const side of [-1, 1]) {
    const v = 0.186 + side * 0.906,
      y = form.eaves - 0.193;
    box(
      out,
      direct,
      'timber',
      -3.771,
      3.768,
      y - 0.231,
      y + 0.097,
      v - 0.137,
      v + 0.137,
      green[4],
      true,
    );
    box(out, direct, 'timber', -3.782, 3.771, y - 0.182, y - 0.13, v - 0.154, v + 0.158, ochre);
    box(out, direct, 'timber', -3.751, 3.742, y + 0.085, y + 0.148, v - 0.162, v + 0.166, salmon);
    if (level === 0) continue;
    const n = level === 1 ? 11 : 25;
    for (let i = 0; i < n; i++) {
      const u = -3.641 + ((i + 0.5) * 7.282) / n;
      box(
        out,
        direct,
        'timber',
        u - 0.086,
        u + 0.083,
        y + 0.014,
        y + 0.138,
        v - 0.158,
        v + 0.166,
        green[(i + 2) % green.length],
        true,
      );
      if (level < 2) continue;
      const d = v + side * 0.171;
      face(
        out,
        'timber',
        [
          P(u - 0.063, y + 0.064, d),
          P(u, y + 0.116, d),
          P(u + 0.062, y + 0.059, d),
          P(u, y + 0.02, d),
        ],
        ochre,
        P(0, 0, side),
      );
      face(
        out,
        'timber',
        [
          P(u - 0.019, y + 0.059, d + side * 0.003),
          P(u, y + 0.085, d + side * 0.003),
          P(u + 0.021, y + 0.06, d + side * 0.003),
          P(u, y + 0.037, d + side * 0.003),
        ],
        i % 2 === 0 ? mint : salmon,
        P(0, 0, side),
      );
    }
    for (const u of piers) {
      box(
        out,
        direct,
        'timber',
        u - 0.148,
        u + 0.142,
        y - 0.287,
        y + 0.075,
        v - 0.352,
        v + 0.331,
        green[1],
        true,
      );
      for (const [i, r] of [0.201, 0.262, 0.324].entries()) {
        const h = y - 0.249 + i * 0.059;
        box(
          out,
          direct,
          'timber',
          u - 0.093,
          u + 0.097,
          h,
          h + 0.046,
          v - r,
          v + r,
          i === 1 ? salmon : green[2],
          true,
        );
      }
    }
  }
  if (level < 1) return;
  for (const u of piers) {
    box(out, direct, 'timber', u - 0.126, u + 0.128, 2.771, 2.951, -0.893, 1.191, green[4], true);
  }
}
function build(out, level) {
  const roofFrame = {
    ...form,
    P: (u, y, v) => P(u, y, v + form.vShift),
    V: (u, v) => P(u, 0, v),
    mode: 'gate',
  };
  roof(out, roofFrame, level);
  rolls(out, roofFrame, level);
  landings(out, level);
  for (const [i, [u, v]] of posts.flat().entries()) column(out, u, v, i, level);
  doors(out, level);
  bracketwork(out, level);
  plaque(out, level);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
