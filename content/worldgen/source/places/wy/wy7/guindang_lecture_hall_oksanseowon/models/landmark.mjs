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
const postsPaint = ['a4544e', '9b5550', 'ae5b54', '9c524c', 'a45d50'].map(rgb);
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
  const lift = F.mode === 'central' ? 0.187 : F.mode === 'front' ? 0.233 : 0.038;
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
      const gable = mode !== 'plain';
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
    if (mode === 'plain') continue;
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
  if (level === 0 || (level === 1 && mode === 'plain')) return;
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
      if (level === 3 && mode !== 'plain' && s === 1) {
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
const { roof: ranges, deck, piers, stair, entrance, rear } = shape;
const frame = { P, V: (u, v) => P(u, 0, v) };
const y = deck.y;
const ceiling = 2.819;
const ochre = rgb('caa56a'),
  lime = rgb('b99168'),
  red = rgb('9e5348');
const teal = ['57816f', '538370', '598a77', '5d917f'].map(rgb);
const pale = rgb('afbb9e'),
  darkTeal = rgb('40695b'),
  ink = rgb('3b3a30');
const honey = rgb('b9a080'),
  plank = rgb('a78c72');
const near = entrance.v,
  far = rear.v;
function platform(out, level) {
  const { uMin, uMax, vMin, vMax, foundation } = deck;
  box(out, frame, 'rock', uMin, uMax, foundation, y - 0.097, vMin, vMax, stone);
  box(
    out,
    frame,
    'stone',
    uMin - 0.031,
    uMax + 0.031,
    y - 0.123,
    y - 0.007,
    vMin - 0.029,
    vMax + 0.022,
    light,
  );
  box(
    out,
    frame,
    'timber',
    entrance.left + 0.046,
    entrance.right - 0.047,
    y - 0.019,
    y + 0.031,
    far - 0.028,
    near + 0.383,
    plank,
    true,
  );
  const n = level === 0 ? 3 : 5;
  for (let i = 0; i < n; i++) {
    const a = stair.outer + ((stair.inner - stair.outer) * i) / n,
      b = stair.outer + ((stair.inner - stair.outer) * (i + 1)) / n;
    const h = stair.ground + ((y - stair.ground) * (i + 1)) / n;
    box(
      out,
      frame,
      'rock',
      stair.u - stair.half,
      stair.u + stair.half,
      stair.ground - 0.233,
      h - 0.069,
      b - 0.028,
      a + 0.028,
      stone,
    );
    box(
      out,
      frame,
      'stone',
      stair.u - stair.half - 0.016,
      stair.u + stair.half + 0.016,
      h - 0.092,
      h,
      b - 0.031,
      a + 0.038,
      i % 2 === 0 ? stone : light,
    );
  }
  if (level < 2) return;
  for (let row = 0; row < 3; row++) {
    const n = 29 + row;
    for (let i = 0; i < n; i++) {
      const z = (i * 7 + row * 3) % 9,
        w = (uMax - uMin) / n;
      const a = uMin + 0.031 + (i + (row === 1 && i > 0 ? 0.234 : 0)) * w,
        b = Math.min(uMax, a + w * 0.907);
      const h = y - 0.263 - (row + 1) * 0.25 + (z - 4) * 0.008,
        k = vMax + 0.008;
      const poly = [
        [a + 0.059, h - 0.092, k],
        [b - 0.052, h - 0.096, k],
        [b, h + 0.023, k],
        [b - 0.079, h + 0.122, k],
        [a + 0.081, h + 0.129, k],
        [a, h - 0.002, k],
      ];
      const tip = P((a + b) / 2, h + 0.016, k + 0.024 + (z % 4) * 0.011);
      const tone = [stone, light, rgb('998b71')][z % 3];
      for (let j = 0; j < poly.length; j++)
        face(
          out,
          'rock',
          [tip, P(...poly[j]), P(...poly[(j + 1) % poly.length])],
          tone,
          P(0, 0, 1),
        );
    }
  }
}
function column(out, u, v, level, i) {
  const n = level === 0 ? 4 : level === 1 ? 6 : 9;
  const r = 0.139 + (i % 4) * 0.006,
    hi = ceiling - 0.01,
    lo = y + 0.079;
  const at = (k, h, s) =>
    P(u + r * Math.cos((k * Math.PI * 2) / n) * s, h, v + r * Math.sin((k * Math.PI * 2) / n) * s);
  box(
    out,
    frame,
    'stone',
    u - 0.226,
    u + 0.228,
    y - 0.032,
    lo + 0.026,
    v - 0.221,
    v + 0.218,
    stone,
  );
  for (let j = 0; j < n; j++) {
    const a = ((j + 0.5) * 2 * Math.PI) / n;
    face(
      out,
      'post',
      [at(j, lo, 1.11), at(j + 1, lo, 1.11), at(j + 1, hi, 0.951), at(j, hi, 0.951)],
      postsPaint[i % postsPaint.length],
      P(Math.cos(a), 0, Math.sin(a)),
    );
  }
}
function roomFrame(out, a, b, v, level) {
  const top = ceiling - 0.152,
    bottom = y + 0.045;
  box(out, frame, 'plaster', a, b, bottom, top, v - 0.083, v + 0.079, lime);
  if (level < 1) return;
  for (const f of [-1, 1]) {
    const d = v + f * 0.081;
    for (const [lo, hi] of [
      [bottom + 0.227, bottom + 1.264],
      [bottom + 1.544, top - 0.289],
    ]) {
      box(out, frame, 'timber', a + 0.062, b - 0.059, lo, hi, d - 0.048, d + 0.051, red);
      box(
        out,
        frame,
        'plaster',
        a + 0.129,
        b - 0.127,
        lo + 0.075,
        hi - 0.073,
        d - 0.053,
        d + 0.056,
        ochre,
      );
      if (level > 1)
        box(
          out,
          frame,
          'plaster',
          a + 0.155,
          b - 0.153,
          lo + 0.103,
          hi - 0.108,
          d - 0.061,
          d + 0.064,
          rgb('c3a16c'),
        );
    }
    box(out, frame, 'plaster', a, b, bottom, bottom + 0.192, d - 0.046, d + 0.05, pale);
  }
}
function rooms(out, level) {
  const lo = piers[0] + 0.08,
    a = entrance.left,
    b = entrance.right,
    hi = piers.at(-1) - 0.08;
  for (const [l, r] of [
    [lo, a],
    [b, hi],
  ]) {
    roomFrame(out, l, r, near, level);
    roomFrame(out, l, r, far, level);
    for (const u of [l, r - 0.138]) {
      box(out, frame, 'plaster', u, u + 0.135, y + 0.034, ceiling - 0.151, far, near, lime);
      if (level > 0)
        box(
          out,
          frame,
          'timber',
          u - 0.035,
          u + 0.174,
          y + 0.05,
          y + 0.183,
          far + 0.023,
          near - 0.021,
          red,
        );
    }
  }
  for (const [i, [l, r]] of [
    [a, piers[2]],
    [piers[2], piers[3]],
    [piers[3], b],
  ].entries()) {
    const m = (l + r) / 2,
      s = (r - l) * 0.343,
      top = ceiling - 0.239;
    if (level === 0) {
      box(out, frame, 'plank', l, r, y + 0.034, top, far - 0.057, far + 0.077, teal[2]);
      continue;
    }
    for (const [a, b] of [
      [l, m - s],
      [m + s, r],
    ])
      box(out, frame, 'plaster', a, b, y + 0.031, top, far - 0.083, far + 0.074, lime);
    box(
      out,
      frame,
      'timber',
      m - s - 0.035,
      m + s + 0.037,
      y + 0.076,
      top + 0.032,
      far - 0.073,
      far + 0.076,
      red,
    );
    box(
      out,
      frame,
      'plank',
      m - s,
      m + s,
      y + 0.13,
      top - 0.077,
      far + 0.061,
      far + 0.097,
      teal[i % teal.length],
    );
    for (const u of [m - s + 0.083, m - 0.023, m + s - 0.083])
      box(
        out,
        frame,
        'plank',
        u - 0.03,
        u + 0.029,
        y + 0.144,
        top - 0.09,
        far + 0.102,
        far + 0.158,
        darkTeal,
      );
    if (level > 1)
      for (let j = 0; j < 7; j++) {
        const v = y + 0.243 + ((top - y - 0.347) * (j + 1)) / 8;
        box(
          out,
          frame,
          'timber',
          m - s + 0.053,
          m + s - 0.052,
          v - 0.008,
          v + 0.012,
          far + 0.096,
          far + 0.124,
          teal[i],
        );
      }
  }
}
function beams(out, level) {
  for (const side of [-1, 1]) {
    const v = side > 0 ? near + 0.038 : far - 0.028,
      hi = ceiling + 0.102;
    box(
      out,
      frame,
      'timber',
      -7.829,
      7.884,
      hi - 0.245,
      hi + 0.081,
      v - 0.131,
      v + 0.136,
      darkTeal,
      true,
    );
    box(out, frame, 'timber', -7.848, 7.857, hi - 0.139, hi - 0.089, v - 0.148, v + 0.143, ochre);
    const n = level === 0 ? 6 : level === 1 ? 13 : 48;
    for (let i = 0; i < n; i++) {
      const u = -7.994 + ((i + 0.5) * 15.984) / n;
      box(
        out,
        frame,
        'timber',
        u - 0.075,
        u + 0.075,
        hi + 0.028,
        hi + 0.119,
        v - 0.127,
        v + 0.129,
        teal[i % 4],
        true,
      );
      if (level < 2) continue;
      const d = v + side * 0.145,
        k = hi + 0.042;
      face(
        out,
        'timber',
        [P(u - 0.062, k, d), P(u, k + 0.064, d), P(u + 0.063, k, d), P(u, k - 0.051, d)],
        ochre,
        P(0, 0, side),
      );
      face(
        out,
        'timber',
        [
          P(u - 0.027, k, d + side * 0.004),
          P(u, k + 0.024, d + side * 0.004),
          P(u + 0.027, k, d + side * 0.004),
          P(u, k - 0.023, d + side * 0.004),
        ],
        i % 3 === 0 ? lime : pale,
        P(0, 0, side),
      );
    }
    if (level < 1) continue;
    for (const [i, u] of piers.entries()) {
      box(
        out,
        frame,
        'timber',
        u - 0.146,
        u + 0.143,
        hi - 0.297,
        hi - 0.137,
        v - 0.212,
        v + 0.213,
        teal[i % 4],
        true,
      );
      box(
        out,
        frame,
        'timber',
        u - 0.178,
        u + 0.181,
        hi - 0.228,
        hi - 0.182,
        v - 0.202,
        v + 0.216,
        red,
      );
      if (level > 1)
        box(
          out,
          frame,
          'timber',
          u - 0.104,
          u + 0.106,
          hi - 0.163,
          hi - 0.116,
          v - 0.362,
          v + 0.36,
          lime,
        );
    }
  }
  if (level > 1)
    for (const u of [-5.66, 5.671])
      box(out, frame, 'timber', u - 0.104, u + 0.102, 2.816, 3.165, -3.42, 3.422, red, true);
  if (level < 1) return;
  for (const v of [near - 0.811, far + 1.2])
    box(
      out,
      frame,
      'timber',
      -7.518,
      7.598,
      ceiling - 0.178,
      ceiling + 0.029,
      v - 0.102,
      v + 0.102,
      red,
      true,
    );
  if (level > 1) {
    const n = level === 2 ? 15 : 29;
    for (let i = 0; i < n; i++) {
      const u = -7.453 + ((i + 0.5) * 14.927) / n;
      box(
        out,
        frame,
        'timber',
        u - 0.046,
        u + 0.045,
        ceiling - 0.185,
        ceiling - 0.082,
        far + 0.165,
        near - 0.118,
        teal[i % 4],
        true,
      );
    }
  }
}
const glyphs = {
  court: [
    [
      [0.09, 0.87, 0.09, 0.15],
      [0.09, 0.87, 0.27, 0.87],
      [0.27, 0.87, 0.18, 0.64],
      [0.18, 0.64, 0.24, 0.49],
      [0.35, 0.67, 0.9, 0.67],
      [0.35, 0.67, 0.35, 0.52],
      [0.9, 0.67, 0.9, 0.53],
      [0.42, 0.51, 0.86, 0.51],
      [0.34, 0.38, 0.88, 0.38],
      [0.49, 0.37, 0.42, 0.18],
      [0.68, 0.37, 0.73, 0.13],
      [0.73, 0.13, 0.89, 0.17],
    ],
    [
      [0.12, 0.73, 0.89, 0.73],
      [0.19, 0.84, 0.76, 0.84],
      [0.2, 0.61, 0.81, 0.61],
      [0.44, 0.9, 0.44, 0.28],
      [0.17, 0.45, 0.81, 0.45],
      [0.21, 0.34, 0.81, 0.34],
      [0.21, 0.34, 0.21, 0.13],
      [0.81, 0.34, 0.81, 0.13],
      [0.21, 0.14, 0.81, 0.14],
      [0.24, 0.24, 0.77, 0.24],
    ],
    [
      [0.51, 0.87, 0.51, 0.21],
      [0.17, 0.42, 0.17, 0.2],
      [0.17, 0.2, 0.81, 0.2],
      [0.81, 0.2, 0.81, 0.45],
    ],
    [
      [0.15, 0.81, 0.83, 0.81],
      [0.23, 0.56, 0.78, 0.56],
      [0.16, 0.22, 0.9, 0.22],
      [0.46, 0.82, 0.46, 0.24],
      [0.64, 0.44, 0.76, 0.324],
    ],
  ],
  inner: [
    [
      [0.49, 0.91, 0.49, 0.68],
      [0.28, 0.844, 0.38, 0.72],
      [0.72, 0.861, 0.65, 0.717],
      [0.16, 0.68, 0.86, 0.68],
      [0.16, 0.68, 0.16, 0.54],
      [0.86, 0.68, 0.86, 0.54],
      [0.32, 0.54, 0.71, 0.54],
      [0.32, 0.53, 0.32, 0.41],
      [0.71, 0.53, 0.71, 0.41],
      [0.32, 0.41, 0.71, 0.41],
      [0.29, 0.288, 0.73, 0.288],
      [0.5, 0.41, 0.5, 0.14],
      [0.15, 0.14, 0.88, 0.14],
    ],
    [
      [0.27, 0.88, 0.15, 0.6],
      [0.15, 0.6, 0.09, 0.49],
      [0.17, 0.62, 0.17, 0.13],
      [0.36, 0.69, 0.86, 0.69],
      [0.37, 0.31, 0.93, 0.31],
    ],
    [
      [0.14, 0.72, 0.86, 0.72],
      [0.51, 0.91, 0.51, 0.16],
      [0.51, 0.16, 0.36, 0.12],
      [0.24, 0.59, 0.33, 0.49],
      [0.77, 0.58, 0.65, 0.49],
      [0.49, 0.34, 0.22, 0.23],
      [0.54, 0.34, 0.81, 0.23],
      [0.64, 0.85, 0.8, 0.78],
    ],
  ],
};
function inscription(out, level) {
  for (const [kind, bottom, depth, w] of [
    ['court', 2.613, 2.457, 1.225],
    ['inner', 2.353, -0.117, 0.893],
  ]) {
    const paper = kind === 'court' ? rgb('d9c4a0') : ink,
      color = kind === 'court' ? ink : rgb('bba276');
    box(
      out,
      frame,
      'timber',
      -w - 0.046,
      w + 0.046,
      bottom - 0.038,
      bottom + 0.348,
      depth - 0.178,
      depth + 0.016,
      dark,
    );
    box(out, frame, 'shade', -w, w, bottom, bottom + 0.315, depth + 0.014, depth + 0.031, paper);
    if (level < 2) continue;
    const text = glyphs[kind],
      space = (2 * w) / text.length;
    for (const [i, row] of text.entries())
      for (const [a, b, c, d] of row) {
        const x = -w + i * space + 0.048,
          u = x + a * (space - 0.093),
          t = x + c * (space - 0.093);
        const yy = bottom + 0.038 + b * 0.238,
          zz = bottom + 0.038 + d * 0.238;
        const dx = t - u,
          dy = zz - yy,
          k = 0.0091 / Math.hypot(dx, dy),
          v = depth + 0.036;
        face(
          out,
          'shade',
          [
            P(u - dy * k, yy + dx * k, v),
            P(t - dy * k, zz + dx * k, v),
            P(t + dy * k, zz - dx * k, v),
            P(u + dy * k, yy - dx * k, v),
          ],
          color,
          P(0, 0, 1),
        );
      }
  }
}
function build(out, level) {
  for (const r of ranges) {
    const local = { ...r, P: (u, y, v) => P(u + r.u, y, v), V: (u, v) => P(u, 0, v) };
    roof(out, local, level);
    if (level > 1 || r.id === 'center') rolls(out, local, level);
  }
  platform(out, level);
  for (const [i, u] of piers.entries()) {
    column(out, u, near, level, i);
    column(out, u, far, level, i + 2);
  }
  rooms(out, level);
  beams(out, level);
  if (level > 0) inscription(out, level);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
