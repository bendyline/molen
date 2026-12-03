import {
  fbox,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  uprights: { slot: 'trim', graph: 'wood_vertical', roughness: 0.96 },
  panels: { slot: 'wall', graph: 'wood_vertical', roughness: 0.98 },
  beam: { slot: 'trim', graph: 'wood_plain', roughness: 0.95 },
  wall: { slot: 'wall', graph: 'plaster_lime', roughness: 0.98 },
  stone: { slot: 'foundation', graph: 'stone_drywall', roughness: 0.99 },
  tread: { slot: 'trim', graph: 'stone_granite', roughness: 0.97 },
  roof: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.98 },
};
const { axis, front, shape } = site;
const P = (u, y, v) => [u * axis[0] + v * front[0], y, u * axis[1] + v * front[1]];
const V = (u, v) => P(u, 0, v);
const F = { P };
const red = rgb('a65347'),
  oldRed = rgb('815047'),
  wood = rgb('755e4a'),
  dark = rgb('493b30'),
  moss = rgb('566f5a'),
  teal = rgb('638b75'),
  shadedTeal = rgb('365447'),
  lining = rgb('87a497'),
  ochre = rgb('c29b56'),
  pale = rgb('bdb59d'),
  gold = rgb('d5bb78'),
  black = rgb('332e26');
const tiles = ['536172', '626d79', '566774', '75808c', '596675'].map(rgb);
const stones = ['9c8b71', '867b67', 'b5a687', '9b917e', 'aba48a', '958a71', '776d5b'].map(rgb);
const box = (out, slot, u0, u1, y0, y1, v0, v1, color, bottom = false) =>
  fbox(out, slot, F, u0, u1, y0, y1, v0, v1, color, { bottom });
function face(out, slot, points, color, normal) {
  const [a, b, c, d] = points;
  const x = b.map((v, i) => v - a[i]),
    y = c.map((v, i) => v - a[i]);
  const n = [x[1] * y[2] - x[2] * y[1], x[2] * y[0] - x[0] * y[2], x[0] * y[1] - x[1] * y[0]];
  const reverse = n.reduce((s, x, i) => s + x * normal[i], 0) < 0;
  if (d) quad4(out, slot, a, ...(reverse ? [d, c, b] : [b, c, d]), color);
  else tri(out, slot, a, ...(reverse ? [c, b] : [b, c]), color);
}
function column(out, u, v, low, high, radius, level) {
  const count = [5, 8, 10, 14][level];
  for (let i = 0; i < count; i++) {
    const a = (i * Math.PI * 2) / count,
      b = ((i + 1) * Math.PI * 2) / count;
    const p = (y, r, t) => P(u + r * Math.cos(t), y, v + r * Math.sin(t));
    face(
      out,
      'uprights',
      [p(low, radius, a), p(low, radius, b), p(high, radius * 0.9, b), p(high, radius * 0.9, a)],
      i % 5 === 0 ? oldRed : red,
      V(Math.cos((a + b) / 2), Math.sin((a + b) / 2)),
    );
  }
}
function terrainStructure(out, level) {
  for (const { half, back, front: edge, top, bottom } of [shape.upper, shape.lower]) {
    box(out, 'stone', -half, half, bottom, top, back, edge, stones[0]);
    const rows = [0, 2, 3, 3][level],
      count = level === 1 ? 8 : 13;
    for (let j = 0; j < rows; j++) {
      const y = bottom + ((top - bottom) * j) / rows,
        z = bottom + ((top - bottom) * (j + 1)) / rows;
      for (let i = 0; i < count; i++) {
        const a = -half + (2 * half * i) / count,
          b = -half + (2 * half * (i + 1)) / count;
        const s = 0.073 * (((i * 7 + j * 11) % 5) - 2);
        const h = 0.025 * ((i * 5 + j * 3) % 3);
        face(
          out,
          'stone',
          [
            P(a + 0.05, y + h, edge + 0.009),
            P(b - 0.04, y + 0.024, edge + 0.013),
            P(b - 0.05 + s, z - 0.015, edge + 0.024),
            P(a + 0.064 + s, z - 0.011 - h, edge + 0.022),
          ],
          stones[(i * 19 + j * 5) % stones.length],
          V(0, 1),
        );
      }
    }
  }
  for (const { u, inner, outer, top, bottom, half, count: steps } of shape.stairs) {
    const count = level === 0 ? 3 : steps;
    for (let i = 0; i < count; i++) {
      const a = outer - ((outer - inner) * (i + 1)) / count,
        b = outer - ((outer - inner) * i) / count;
      const y = bottom + ((top - bottom) * (i + 1)) / count,
        s = ((i % 3) - 1) * 0.011;
      box(
        out,
        'tread',
        u - half + s,
        u + half + s,
        bottom - 0.132,
        y,
        a - 0.011,
        b,
        stones[(i + 2) % stones.length],
      );
      if (level > 1) {
        const k = u - 0.13 + 0.113 * i;
        box(
          out,
          'tread',
          u - half + s + 0.017,
          k - 0.009,
          y - 0.031,
          y + 0.009,
          a + 0.006,
          b - 0.009,
          stones[(i + 1) % stones.length],
        );
        box(
          out,
          'tread',
          k + 0.013,
          u + half + s - 0.013,
          y - 0.026,
          y + 0.005,
          a + 0.011,
          b - 0.014,
          stones[(i + 4) % stones.length],
        );
      }
    }
  }
}
function roof(out, level) {
  const { half, depth, eaves, ridge, endRise } = shape.roof;
  const us =
    level === 0 ? [-1, -0.56, 0.56, 1] : [-1, -0.883, -0.65, -0.33, 0, 0.33, 0.65, 0.883, 1];
  const ts = level === 0 ? [0, 0.516, 1] : [0, 0.199, 0.408, 0.622, 0.829, 1];
  function point(u, t, side, dy = 0) {
    return P(
      u * (half - 0.078 * t),
      eaves +
        (ridge - eaves) * t * (0.58 + 0.42 * t) +
        endRise * Math.pow(Math.abs(u), 4) * (1 - 0.19 * t) +
        dy,
      side * depth * (1 - t),
    );
  }
  const up = [0, 1, 0],
    down = [0, -1, 0];
  for (const s of [-1, 1]) {
    for (const [i, u] of us.slice(0, -1).entries()) {
      const w = us[i + 1];
      for (const [j, t] of ts.slice(0, -1).entries()) {
        const q = ts[j + 1];
        face(
          out,
          'roof',
          [point(u, t, s), point(w, t, s), point(w, q, s), point(u, q, s)],
          tiles[(i + 2 * j) % tiles.length],
          up,
        );
        face(
          out,
          'beam',
          [
            point(u, t, s, -0.083),
            point(w, t, s, -0.083),
            point(w, q, s, -0.083),
            point(u, q, s, -0.083),
          ],
          dark,
          down,
        );
      }
      face(
        out,
        'roof',
        [point(u, 0, s), point(w, 0, s), point(w, 0, s, -0.102), point(u, 0, s, -0.102)],
        tiles[1],
        V(0, s),
      );
    }
    const count = [0, 15, 24, 32][level];
    for (let i = 0; i < count; i++) {
      const u = -0.963 + (1.926 * (i + 0.5)) / count,
        w = 0.435 / count,
        mid = 0.052 + ((i * 7) % 3) * 0.005;
      for (const [j, t] of ts.slice(0, -1).entries()) {
        const q = ts[j + 1],
          shade = tiles[(i + j) % tiles.length];
        for (const [l, a, r, b] of [
          [u - w, 0.006, u, mid],
          [u, mid, u + w, 0.006],
        ])
          face(
            out,
            'roof',
            [point(l, t, s, a), point(r, t, s, b), point(r, q, s, b), point(l, q, s, a)],
            shade,
            up,
          );
      }
      const [x, y] = [u * half, point(u, 0, s)[1] - 0.021],
        z = s * (depth - 0.004);
      const n = level === 1 ? 4 : 8,
        radius = 0.096 + ((i * 3) % 5) * 0.003;
      for (let j = 0; j < n; j++) {
        const a = (j * Math.PI * 2) / n,
          b = ((j + 1) * Math.PI * 2) / n,
          d = radius * 0.683;
        face(
          out,
          'roof',
          [
            P(x, y, z),
            P(x + radius * Math.cos(a), y + d * Math.sin(a), z),
            P(x + radius * Math.cos(b), y + d * Math.sin(b), z),
          ],
          tiles[(i + 3) % tiles.length],
          V(0, s),
        );
      }
    }
  }
  for (const end of [-1, 1]) {
    const x = end * (shape.wall.half + 0.012),
      halfVisible = depth * 0.75;
    face(
      out,
      'wall',
      [P(x, eaves - 0.045, -halfVisible), P(x, eaves - 0.045, halfVisible), P(x, ridge - 0.071, 0)],
      ochre,
      V(end, 0),
    );
    for (const side of [-1, 1])
      for (const [j, t] of ts.slice(0, -1).entries()) {
        const q = ts[j + 1];
        face(
          out,
          'roof',
          [
            point(end, t, side),
            point(end, q, side),
            point(end, q, side, -0.118),
            point(end, t, side, -0.118),
          ],
          tiles[(j + 2) % tiles.length],
          V(end, 0),
        );
      }
  }
  for (const [i, u] of us.slice(0, -1).entries()) {
    const b = us[i + 1],
      x = half - 0.078,
      h = (n) => ridge + 0.81 * endRise * Math.pow(Math.abs(n), 4);
    face(
      out,
      'roof',
      [
        P(u * x, h(u) + 0.123, -0.106),
        P(b * x, h(b) + 0.123, -0.106),
        P(b * x, h(b) + 0.123, 0.106),
        P(u * x, h(u) + 0.123, 0.106),
      ],
      tiles[2],
      up,
    );
    for (const s of [-1, 1])
      face(
        out,
        'roof',
        [
          P(u * x, h(u) - 0.089, s * 0.114),
          P(b * x, h(b) - 0.089, s * 0.114),
          P(b * x, h(b) + 0.123, s * 0.106),
          P(u * x, h(u) + 0.123, s * 0.106),
        ],
        tiles[0],
        V(0, s),
      );
  }
}
function shutters(out, u, isDoor, level) {
  const d = shape.wall.front,
    h = isDoor ? 0.833 : 0.657,
    low = isDoor ? 0.492 : 0.744,
    top = 2.373;
  box(
    out,
    'beam',
    u - h - 0.061,
    u + h + 0.061,
    low - 0.057,
    top + 0.066,
    d + 0.028,
    d + 0.078,
    red,
  );
  box(out, 'panels', u - h, u + h, low, top, d + 0.071, d + 0.093, shadedTeal);
  if (level > 0) {
    for (const side of [-1, 1]) {
      const l = Math.min(u, u + side * h) + 0.031,
        r = Math.max(u, u + side * h) - 0.03;
      box(
        out,
        'panels',
        l + 0.031,
        r - 0.027,
        low + 0.072,
        top - 0.067,
        d + 0.094,
        d + 0.106,
        lining,
      );
      const count = [0, 6, 10, 14][level];
      for (let i = 0; i <= count; i++) {
        const a = l + ((r - l) * i) / count;
        box(out, 'uprights', a - 0.014, a + 0.014, low, top, d + 0.101, d + 0.131, teal);
      }
      for (const f of [0.054, 0.164, 0.399, 0.473, 0.635, 0.703, 0.871, 0.948])
        box(
          out,
          'beam',
          l,
          r,
          low + (top - low) * f - 0.012,
          low + (top - low) * f + 0.012,
          d + 0.108,
          d + 0.146,
          moss,
        );
    }
    if (isDoor && level > 1)
      for (const s of [-1, 1])
        box(
          out,
          'beam',
          u + s * 0.055 - 0.025,
          u + s * 0.055 + 0.025,
          1.343,
          1.413,
          d + 0.142,
          d + 0.173,
          black,
        );
  }
  for (const f of [low + 0.03, top - 0.028])
    box(out, 'beam', u - h, u + h, f - 0.033, f + 0.033, d + 0.095, d + 0.152, teal);
}
function plaque(out, level) {
  const d = shape.wall.front + 0.288;
  box(out, 'beam', -0.526, 0.526, 2.558, 2.825, d - 0.022, d + 0.022, oldRed);
  box(out, 'panels', -0.491, 0.491, 2.588, 2.798, d + 0.023, d + 0.03, black);
  if (level < 2) return;
  const lines = [
    // The two characters read from right to left when facing the old plaque.
    [
      [0.25, 0.94],
      [0.17, 0.76],
      [0.232, 0.79],
      [0.16, 0.565],
      [0.287, 0.6],
    ],
    [
      [0.282, 0.739],
      [0.321, 0.546],
    ],
    [
      [0.23, 0.587],
      [0.231, 0.154],
    ],
    [
      [0.203, 0.532],
      [0.171, 0.305],
    ],
    [
      [0.28, 0.509],
      [0.307, 0.295],
    ],
    [
      [0.342, 0.827],
      [0.466, 0.809],
    ],
    [
      [0.363, 0.755],
      [0.352, 0.524],
    ],
    [
      [0.407, 0.741],
      [0.402, 0.548],
    ],
    [
      [0.459, 0.739],
      [0.46, 0.534],
    ],
    [
      [0.348, 0.479],
      [0.462, 0.477],
    ],
    [
      [0.407, 0.463],
      [0.407, 0.25],
    ],
    [
      [0.34, 0.212],
      [0.46, 0.214],
    ],
    [
      [-0.45, 0.876],
      [-0.445, 0.183],
    ],
    [
      [-0.44, 0.879],
      [-0.33, 0.888],
      [-0.335, 0.614],
      [-0.447, 0.605],
    ],
    [
      [-0.432, 0.745],
      [-0.329, 0.747],
    ],
    [
      [-0.282, 0.883],
      [-0.164, 0.866],
      [-0.169, 0.177],
      [-0.215, 0.185],
    ],
    [
      [-0.286, 0.883],
      [-0.284, 0.623],
      [-0.175, 0.623],
    ],
    [
      [-0.279, 0.754],
      [-0.172, 0.744],
    ],
    [
      [-0.307, 0.585],
      [-0.356, 0.49],
    ],
    [
      [-0.327, 0.522],
      [-0.246, 0.529],
      [-0.274, 0.454],
      [-0.35, 0.379],
    ],
    [
      [-0.322, 0.502],
      [-0.287, 0.444],
      [-0.223, 0.387],
    ],
    [
      [-0.338, 0.36],
      [-0.335, 0.253],
      [-0.241, 0.259],
      [-0.249, 0.366],
      [-0.338, 0.36],
    ],
  ];
  for (const path of lines)
    for (let i = 1; i < path.length; i++) {
      const [a, p] = path[i - 1],
        [b, q] = path[i],
        y = 2.572 + 0.236 * p,
        z = 2.572 + 0.236 * q,
        length = Math.hypot(b - a, z - y);
      const dx = (-(z - y) * 0.006) / length,
        dy = ((b - a) * 0.006) / length;
      face(
        out,
        'beam',
        [
          P(a - dx, y - dy, d + 0.032),
          P(b - dx, z - dy, d + 0.032),
          P(b + dx, z + dy, d + 0.032),
          P(a + dx, y + dy, d + 0.032),
        ],
        gold,
        V(0, 1),
      );
    }
}
function hall(out, level) {
  const { wall, posts, porch } = shape,
    { half, base, ceiling, front: edge, back } = wall;
  box(out, 'wall', -half, half, base, ceiling, back, edge, ochre);
  box(out, 'wall', -half + 0.059, half - 0.059, -0.248, base, back - 0.008, edge - 0.089, pale);
  box(
    out,
    'beam',
    porch.left,
    porch.right,
    porch.y - 0.145,
    porch.y,
    porch.back,
    porch.front,
    wood,
    true,
  );
  box(
    out,
    'beam',
    porch.left,
    porch.right,
    porch.y - 0.133,
    porch.y - 0.056,
    porch.front - 0.088,
    porch.front + 0.014,
    red,
  );
  if (level > 1)
    for (let i = 1; i < 25; i++) {
      const u = porch.left + ((porch.right - porch.left) * i) / 25;
      box(
        out,
        'beam',
        u - 0.006,
        u + 0.006,
        porch.y - 0.006,
        porch.y + 0.002,
        porch.back,
        porch.front,
        i % 4 ? wood : oldRed,
      );
    }
  for (const [i, u] of posts.entries()) {
    box(out, 'tread', u - 0.21, u + 0.21, 0.149, 0.238, edge - 0.19, edge + 0.259, stones[i]);
    column(out, u, edge + 0.159, 0.238, 2.791, 0.139, level);
    column(out, u, back - 0.015, 0.216, 2.796, 0.124, level);
    if (level > 0)
      box(
        out,
        'beam',
        u - 0.072,
        u + 0.072,
        0.183,
        porch.y - 0.093,
        porch.front - 0.15,
        porch.front - 0.061,
        red,
      );
  }
  for (const s of [-1, 1]) {
    const [a, b] = s > 0 ? [half + 0.003, half + 0.021] : [-half - 0.021, -half - 0.003];
    box(out, 'wall', a, b, 0.39, 1.336, back + 0.03, edge - 0.032, pale);
    box(out, 'beam', a - 0.061, b + 0.061, 2.678, 2.927, back - 0.037, edge + 0.045, wood);
    for (const v of [back + 0.053, -0.372, edge - 0.048])
      box(out, 'uprights', a - 0.026, b + 0.026, 0.319, 2.674, v - 0.073, v + 0.073, red);
    for (const y of [0.366, 1.346, 2.548])
      box(out, 'beam', a - 0.024, b + 0.024, y - 0.045, y + 0.047, back, edge, red);
    if (level > 0)
      for (const v of [-1.866, -0.772, 0.33, 1.084])
        box(out, 'uprights', a - 0.034, b + 0.034, 2.467, 2.963, v - 0.065, v + 0.066, oldRed);
  }
  box(out, 'wall', -half + 0.014, half - 0.014, 0.162, 0.797, back - 0.056, back + 0.039, pale);
  for (const [i, a] of posts.slice(0, -1).entries()) {
    const b = posts[i + 1];
    box(out, 'panels', a + 0.068, b - 0.069, 0.798, 2.642, back - 0.041, back - 0.008, shadedTeal);
    if (level > 1)
      for (let j = 1; j < 13; j++) {
        const u = a + 0.068 + ((b - a - 0.136) * j) / 13;
        box(
          out,
          'panels',
          u - 0.008,
          u + 0.008,
          0.398,
          2.625,
          back - 0.05,
          back - 0.041,
          j % 4 ? shadedTeal : moss,
        );
      }
    box(out, 'beam', a - 0.057, b + 0.056, 1.469, 1.589, back - 0.072, back - 0.04, red);
  }
  for (const [i, u] of [-2.145, 0.005, 2.157].entries()) {
    box(out, 'panels', u - 0.925, u + 0.925, 0.495, 2.544, edge + 0.005, edge + 0.028, teal);
    shutters(out, u, i === 1, level);
    if (i !== 1) {
      box(out, 'beam', u - 0.659, u + 0.659, 2.392, 2.538, edge + 0.054, edge + 0.089, oldRed);
      box(out, 'beam', u - 0.624, u + 0.624, 2.416, 2.519, edge + 0.089, edge + 0.103, ochre);
    }
  }
  for (const s of [-1, 1]) {
    const v = s === 1 ? edge : back;
    box(out, 'beam', -half - 0.097, half + 0.097, 2.493, 2.716, v - 0.108, v + 0.107, red);
    box(out, 'beam', -half - 0.166, half + 0.167, 2.718, 2.883, v - 0.188, v + 0.191, moss);
    const n = [0, 13, 22, 31][level];
    for (let i = 0; i < n; i++) {
      const u = -3.733 + (7.466 * (i + 0.5)) / n,
        r = 0.04,
        height = 2.795 + 0.18 * Math.pow(Math.abs(u / 3.83), 4);
      const [a, b] = s === 1 ? [v - 0.215, 2.501] : [-2.503, v + 0.188];
      box(out, 'beam', u - r, u + r, height - 0.034, height + 0.037, a, b, i % 3 ? oldRed : red);
      if (level > 1)
        for (let j = 0; j < 4; j++) {
          const t = (j * Math.PI) / 2,
            q = ((j + 1) * Math.PI) / 2,
            p = s * 2.505;
          face(
            out,
            'beam',
            [
              P(u, height, p),
              P(u + r * Math.cos(t), height + r * Math.sin(t), p),
              P(u + r * Math.cos(q), height + r * Math.sin(q), p),
            ],
            j % 2 ? gold : red,
            V(0, s),
          );
        }
    }
  }
  for (const u of posts) {
    box(out, 'beam', u - 0.245, u + 0.245, 2.581, 2.714, edge + 0.089, edge + 0.588, moss);
    if (level > 0) {
      box(out, 'beam', u - 0.33, u + 0.33, 2.713, 2.826, edge + 0.086, edge + 0.771, ochre);
      box(out, 'beam', u - 0.21, u + 0.21, 2.625, 2.702, edge + 0.574, edge + 0.654, teal);
    }
    if (level > 1)
      for (const s of [-1, 1]) {
        box(
          out,
          'beam',
          u + s * 0.16 - 0.05,
          u + s * 0.16 + 0.05,
          2.733,
          2.818,
          edge + 0.768,
          edge + 0.784,
          teal,
        );
        box(
          out,
          'beam',
          u + s * 0.16 - 0.022,
          u + s * 0.16 + 0.022,
          2.758,
          2.795,
          edge + 0.784,
          edge + 0.793,
          gold,
        );
      }
  }
  plaque(out, level);
}
function build(out, level) {
  terrainStructure(out, level);
  hall(out, level);
  roof(out, level);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
