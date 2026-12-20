import {
  fbox,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  upright: { slot: 'trim', graph: 'wood_vertical', roughness: 0.95 },
  grille: { slot: 'door', graph: 'wood_vertical', roughness: 0.97 },
  timber: { slot: 'trim', graph: 'wood_plain', roughness: 0.96 },
  base: { slot: 'foundation', graph: 'stone_drywall', roughness: 0.99 },
  tread: { slot: 'trim', graph: 'stone_granite', roughness: 0.98 },
  stele: { slot: 'wall', graph: 'stone_granite', roughness: 0.96 },
  tile: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.98 },
  paint: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.97 },
};
const { axis, front, shape } = site;
const P = (u, y, v) => [u * axis[0] + v * front[0], y, u * axis[1] + v * front[1]];
const V = (u, v) => P(u, 0, v);
const F = { P };
const red = rgb('9f4a42'),
  softRed = rgb('ae5f51'),
  maroon = rgb('753c35'),
  dark = rgb('463735'),
  teal = rgb('4e816d'),
  jade = rgb('365d51'),
  ochre = rgb('c9a360'),
  gold = rgb('d2bb82'),
  pale = rgb('cdc7b8'),
  plaqueBlack = rgb('35352c'),
  lapis = rgb('516880');
const tiles = ['526271', '616f7b', '657181', '576779', '66717e'].map(rgb);
const masonry = ['a69981', 'af9e80', '8c806b', 'b7aa8e', '9c907b', 'a99b81'].map(rgb);
const stone = ['ab9472', 'ad9878', 'b8a584', '8f826b', '9e8b70', 'a49076'].map(rgb);
const box = (out, slot, a, b, y, z, v, w, c, bottom = false) =>
  fbox(out, slot, F, a, b, y, z, v, w, c, { bottom });
function face(out, slot, points, color, normal) {
  const [a, b, c, d] = points,
    x = b.map((v, i) => v - a[i]),
    y = c.map((v, i) => v - a[i]);
  const n = [x[1] * y[2] - x[2] * y[1], x[2] * y[0] - x[0] * y[2], x[0] * y[1] - x[1] * y[0]];
  const reverse = n.reduce((s, v, i) => s + v * normal[i], 0) < 0;
  if (d) quad4(out, slot, a, ...(reverse ? [d, c, b] : [b, c, d]), color);
  else tri(out, slot, a, ...(reverse ? [c, b] : [b, c]), color);
}
function plinth(out, level) {
  const { slab, stair } = shape;
  box(out, 'base', -slab.half, slab.half, slab.bottom, slab.top - 0.04, slab.back, slab.front, masonry[0]);
  box(
    out,
    'tread',
    -slab.half - 0.022,
    slab.half + 0.023,
    slab.top - 0.099,
    slab.top,
    slab.back - 0.028,
    slab.front + 0.023,
    masonry[1],
  );
  if (level > 0)
    for (const side of [-1, 0, 1]) {
      const rows = level === 1 ? 2 : 4,
        count = level === 1 ? 8 : 13,
        yTop = slab.top - 0.079;
      for (let j = 0; j < rows; j++) {
        const y = slab.bottom + ((yTop - slab.bottom) * j) / rows,
          z = slab.bottom + ((yTop - slab.bottom) * (j + 1)) / rows;
        for (let i = 0; i < count; i++) {
          const offset = 0.046 * (((i * 7 + j * 11) % 5) - 2);
          const p = (fraction, h, gap) =>
            side === 0
              ? P(-slab.half + 2 * slab.half * fraction, h, slab.front + gap)
              : P(side * (slab.half + gap), h, slab.back + (slab.front - slab.back) * fraction);
          const a = i / count,
            b = (i + 1) / count;
          face(
            out,
            'base',
            [
              p(a + 0.007, y + 0.014, 0.017),
              p(b - 0.009, y + 0.031, 0.019),
              p(b - 0.008 + offset / count, z - 0.013, 0.027),
              p(a + 0.014 + offset / count, z - 0.036, 0.029),
            ],
            masonry[(i * 11 + j * 7) % masonry.length],
            side === 0 ? V(0, 1) : V(side, 0),
          );
        }
      }
    }
  const count = level === 0 ? 3 : stair.count;
  for (let i = 0; i < count; i++) {
    const a = stair.outer - ((stair.outer - stair.inner) * (i + 1)) / count,
      b = stair.outer - ((stair.outer - stair.inner) * i) / count;
    const y = stair.ground + ((stair.top - stair.ground) * (i + 1)) / count,
      u = stair.u + ((i % 3) - 1) * 0.012;
    box(
      out,
      'tread',
      u - stair.half,
      u + stair.half,
      stair.ground - 0.143,
      y,
      a - 0.008,
      b,
      masonry[(i + 2) % masonry.length],
    );
    if (level > 1)
      for (const [j, [l, r]] of [
        [u - stair.half + 0.017, u - 0.049],
        [u - 0.022, u + stair.half - 0.014],
      ].entries())
        box(
          out,
          'tread',
          l,
          r,
          y - 0.021,
          y + 0.004,
          a + 0.011,
          b - 0.014,
          masonry[(i + 2 * j + 1) % masonry.length],
        );
  }
}
function canopy(out, level) {
  const { half, depth, eaves, ridge, endRise, hipStop, ridgeHalf } = shape.roof;
  const values = level === 0 ? [-1, 0, 1] : [-1, -0.862, -0.628, -0.311, 0, 0.311, 0.628, 0.862, 1];
  const stages =
    level === 0 ? [0, 0.327, hipStop, 1] : [0, 0.139, 0.302, 0.472, hipStop, 0.802, 0.919, 1];
  const up = [0, 1, 0],
    down = [0, -1, 0];
  const X = (t) => half - (half - ridgeHalf) * Math.min(t / hipStop, 1);
  const Y = (u, t) =>
    eaves +
    (ridge - eaves) * t * (0.53 + 0.47 * t) +
    endRise * Math.pow(Math.abs(u), 4) * (1 - 0.68 * t);
  const point = (u, t, side, dy = 0) => P(X(t) * u, Y(u, t) + dy, side * depth * (1 - t));
  const wing = (side, u, t, dy = 0) =>
    P(side * X(t), Y(1, t) + dy - (1 - Math.abs(u)) * 0.046 * (1 - t), u * depth * (1 - t));
  frieze();
  for (const s of [-1, 1]) {
    for (const [i, u] of values.slice(0, -1).entries()) {
      const w = values[i + 1];
      for (const [j, t] of stages.slice(0, -1).entries()) {
        const q = stages[j + 1];
        surface(point, u, w, t, q, false, i, j);
        if (t < hipStop) surface(wing, u, w, t, q, true, i, j);
      }
      edge(point, u, w, false);
      edge(wing, u, w, true);
    }
    const ribs = [0, 16, 23, 29][level];
    for (let i = 0; i < ribs; i++) {
      const u = -0.948 + (1.896 * (i + 0.5)) / ribs,
        width = 0.441 / ribs;
      ridgeTile(point, u, width, false);
      ridgeTile(wing, u, width, true);
    }
    const d = depth * (1 - hipStop),
      e = Y(1, hipStop),
      x = X(1) * s;
    face(
      out,
      'grille',
      [P(x, e - 0.045, -d), P(x, e - 0.045, d), P(x, Y(1, 1) - 0.042, 0)],
      maroon,
      V(s, 0),
    );
    if (level > 1)
      for (const f of [-0.62, -0.39, -0.17, 0.19, 0.42, 0.67]) {
        const z = f * d,
          y = e + (Y(1, 1) - e) * (1 - Math.abs(f)) - 0.069;
        face(
          out,
          'upright',
          [
            P(x + s * 0.006, e - 0.015, z - 0.015),
            P(x + s * 0.006, e - 0.015, z + 0.015),
            P(x + s * 0.006, y, z + 0.015),
            P(x + s * 0.006, y, z - 0.015),
          ],
          red,
          V(s, 0),
        );
      }
    function coords(p, u, t, wing, dy = 0) {
      return wing ? p(s, u, t, dy) : p(u, t, s, dy);
    }
    function surface(p, u, w, t, q, wing, i, j) {
      const A = (u, t, dy = 0) => coords(p, u, t, wing, dy);
      face(
        out,
        'tile',
        [A(u, t), A(w, t), A(w, q), A(u, q)],
        tiles[(i + j * 2) % tiles.length],
        up,
      );
      face(
        out,
        'timber',
        [A(u, t, -0.085), A(w, t, -0.085), A(w, q, -0.085), A(u, q, -0.085)],
        jade,
        down,
      );
    }
    function edge(p, u, w, wing) {
      const A = (b, h) => coords(p, b, 0, wing, h),
        normal = wing ? V(s, 0) : V(0, s);
      face(out, 'tile', [A(u, 0), A(w, 0), A(w, -0.085), A(u, -0.085)], tiles[2], normal);
      face(out, 'timber', [A(u, -0.085), A(w, -0.085), A(w, -0.191), A(u, -0.191)], red, normal);
    }
    function ridgeTile(p, u, width, wing) {
      const A = (t, h, dy) => coords(p, t, h, wing, dy),
        limit = wing ? hipStop : 1;
      for (const [j, t] of stages.slice(0, -1).entries()) {
        if (t >= limit) break;
        const q = stages[j + 1],
          cap = 0.047 + ((j * 5) % 3) * 0.006,
          tone = tiles[(iSeed(u) + j) % tiles.length];
        face(
          out,
          'tile',
          [A(u - width, t, 0.006), A(u, t, cap), A(u, q, cap), A(u - width, q, 0.006)],
          tone,
          up,
        );
        face(
          out,
          'tile',
          [A(u, t, cap), A(u + width, t, 0.006), A(u + width, q, 0.006), A(u, q, cap)],
          tone,
          up,
        );
      }
      if (level > 1) {
        const c = A(u, 0, -0.017),
          normal = wing ? V(s, 0) : V(0, s),
          r = 0.067;
        for (let j = 0; j < 6; j++) {
          const angle = (j * Math.PI) / 3,
            next = ((j + 1) * Math.PI) / 3;
          const point = (t) =>
            c.map(
              (x, k) =>
                x +
                (k === 1
                  ? r * 0.81 * Math.sin(t)
                  : V(wing ? 0 : 1, wing ? 1 : 0)[k] * r * Math.cos(t)),
            );
          face(out, 'tile', [c, point(angle), point(next)], j % 2 ? tiles[3] : tiles[2], normal);
        }
      }
    }
  }
  // The boards between the bracket blocks: from the top beams up into the lining of the roof.
  function frieze() {
    const { posts } = shape,
      foot = 2.95,
      [w, near, far] = [posts.half + 0.1, posts.front + 0.1, posts.back - 0.1];
    const under = (x, v) => {
      const t = 1 - Math.abs(v) / depth;
      let y;
      if (Math.abs(x) <= X(t)) {
        const u = x / X(t),
          i = Math.max(
            1,
            values.findIndex((a) => a >= u),
          ),
          [a, b] = [values[i - 1], values[i]];
        y = Y(a, t) + ((Y(b, t) - Y(a, t)) * (u - a)) / (b - a);
      } else {
        const q = (hipStop * (half - Math.abs(x))) / (half - ridgeHalf),
          u = v / (depth * (1 - q));
        y = Y(1, q) - (1 - Math.abs(u)) * 0.046 * (1 - q);
      }
      return y - 0.05;
    };
    const boards = (stops, at, normal) => {
      for (const [i, a] of stops.slice(0, -1).entries()) {
        const [x, v] = at(a),
          [z, q] = at(stops[i + 1]);
        face(
          out,
          'timber',
          [P(x, foot, v), P(z, foot, q), P(z, under(z, q), q), P(x, under(x, v), v)],
          jade,
          normal,
        );
      }
    };
    for (const v of [near, far]) {
      const reach = X(1 - Math.abs(v) / depth);
      const stops = [-w, ...values.map((u) => u * reach).filter((x) => Math.abs(x) < w), w];
      boards(stops, (x) => [x, v], V(0, Math.sign(v)));
    }
    const hip = depth * (1 - (hipStop * (half - w)) / (half - ridgeHalf));
    for (const x of [-w, w])
      boards(
        [far, ...[-hip, 0, hip].filter((v) => v > far && v < near), near],
        (v) => [x, v],
        V(Math.sign(x), 0),
      );
  }
  function iSeed(u) {
    return Math.abs(Math.round(u * 51));
  }
  const ridgeY = (u) => Y(u, 1) + 0.092;
  // The ridge tiles run a little past the gables and are closed at both ends.
  const ridgeX = (u) => ridgeHalf * u + (Math.abs(u) === 1 ? 0.04 * u : 0);
  for (const u of [-1, 1])
    face(
      out,
      'tile',
      [
        P(ridgeX(u), ridgeY(u) - 0.2, -0.1),
        P(ridgeX(u), ridgeY(u) - 0.2, 0.1),
        P(ridgeX(u), ridgeY(u) + 0.114, 0.102),
        P(ridgeX(u), ridgeY(u) + 0.114, -0.102),
      ],
      tiles[1],
      V(u, 0),
    );
  for (const [i, u] of values.slice(0, -1).entries()) {
    const b = values[i + 1];
    face(
      out,
      'tile',
      [
        P(ridgeX(u), ridgeY(u) + 0.114, -0.102),
        P(ridgeX(b), ridgeY(b) + 0.114, -0.102),
        P(ridgeX(b), ridgeY(b) + 0.114, 0.102),
        P(ridgeX(u), ridgeY(u) + 0.114, 0.102),
      ],
      tiles[1],
      up,
    );
    for (const d of [-1, 1])
      face(
        out,
        'tile',
        [
          P(ridgeX(u), ridgeY(u) - 0.2, d * 0.1),
          P(ridgeX(b), ridgeY(b) - 0.2, d * 0.1),
          P(ridgeX(b), ridgeY(b) + 0.114, d * 0.102),
          P(ridgeX(u), ridgeY(u) + 0.114, d * 0.102),
        ],
        tiles[0],
        V(0, d),
      );
  }
  for (const [i, t] of stages
    .filter((t) => t <= hipStop)
    .slice(0, -1)
    .entries()) {
    const q = stages[i + 1];
    for (const s of [-1, 1])
      for (const e of [-1, 1]) {
        // A row of tiles along the hip: its width lies across the hip, and it stands on the roof.
        const across = (t, k, dy) =>
          P(e * (X(t) + 0.04 * k), Y(1, t) + dy, s * (depth * (1 - t) - 0.04 * k));
        face(
          out,
          'tile',
          [across(t, -1, 0.068), across(t, 1, 0.068), across(q, 1, 0.067), across(q, -1, 0.067)],
          tiles[(i + 1) % tiles.length],
          up,
        );
        for (const k of [-1, 1])
          face(
            out,
            'tile',
            [across(t, k, -0.03), across(q, k, -0.03), across(q, k, 0.067), across(t, k, 0.068)],
            tiles[i % tiles.length],
            V(e * k, -s * k),
          );
        if (i === 0)
          face(
            out,
            'tile',
            [across(t, -1, -0.03), across(t, 1, -0.03), across(t, 1, 0.068), across(t, -1, 0.068)],
            tiles[2],
            V(e, s),
          );
      }
  }
}
function column(out, u, v, level) {
  const { slab, posts } = shape,
    low = slab.top + 0.122,
    top = 2.654,
    r = posts.radius,
    n = [5, 7, 11, 15][level];
  box(out, 'tread', u - r - 0.053, u + r + 0.054, slab.top, low, v - r - 0.05, v + r + 0.052, pale);
  for (let i = 0; i < n; i++) {
    const a = (i * Math.PI * 2) / n,
      b = ((i + 1) * Math.PI * 2) / n;
    const p = (r, y, t) => P(u + r * Math.cos(t), y, v + r * Math.sin(t));
    face(
      out,
      'upright',
      [p(r, low, a), p(r, low, b), p(r * 0.875, top, b), p(r * 0.875, top, a)],
      i % 3 ? red : softRed,
      V(Math.cos((a + b) / 2), Math.sin((a + b) / 2)),
    );
  }
}
function pavilion(out, level) {
  const { slab, posts } = shape,
    top = 2.626,
    low = slab.top;
  for (const u of [-posts.half, posts.half])
    for (const v of [posts.back, posts.front]) column(out, u, v, level);
  const bay = [
    { a: -posts.half + 0.146, b: posts.half - 0.146, v: posts.front, s: 1, split: true },
    { a: -posts.half + 0.146, b: posts.half - 0.146, v: posts.back, s: -1 },
    { a: posts.back + 0.147, b: posts.front - 0.147, v: -posts.half, s: -1, side: true },
    { a: posts.back + 0.147, b: posts.front - 0.147, v: posts.half, s: 1, side: true },
  ];
  for (const { a, b, v, s, side, split } of bay) {
    const frame = side ? { P: (u, y, w) => P(w, y, -u) } : F;
    const A = side ? -b : a,
      B = side ? -a : b,
      v0 = v - 0.048,
      v1 = v + 0.061;
    const ranges = split
      ? [
          [A, -0.364],
          [0.364, B],
        ]
      : [[A, B]];
    for (const [l, r] of ranges) {
      const strip = (slot, y, z, color) => fbox(out, slot, frame, l, r, y, z, v0, v1, color);
      strip('tread', low, low + 0.139, pale);
      strip('timber', low + 0.137, low + 0.232, jade);
      strip('timber', low + 1.137, low + 1.196, red);
      strip('timber', low + 2.284, low + 2.357, maroon);
      const n = [2, 6, 13, 18][level];
      for (let i = 0; i < n; i++) {
        const u = l + ((r - l) * (i + 0.47)) / n,
          w = level === 0 ? 0.036 : 0.017;
        fbox(
          out,
          'grille',
          frame,
          u - w,
          u + w,
          low + 0.227,
          low + 2.308,
          v0 + 0.005,
          v1 - 0.003,
          i % 4 ? red : softRed,
        );
      }
      if (level > 1)
        for (let i = 0; i < 4; i++) {
          const u = l + ((r - l) * (i + 0.5)) / 4;
          for (const y of [low + 0.164, low + 0.206])
            fbox(
              out,
              'timber',
              frame,
              u - 0.09,
              u + 0.09,
              y - 0.012,
              y + 0.013,
              v0 - 0.008,
              v1 + 0.009,
              teal,
            );
        }
    }
    fbox(
      out,
      'timber',
      frame,
      A - 0.14,
      B + 0.14,
      top - 0.182,
      top + 0.017,
      v0 - 0.121,
      v1 + 0.116,
      red,
    );
    fbox(
      out,
      'timber',
      frame,
      A - 0.163,
      B + 0.162,
      top + 0.023,
      top + 0.181,
      v0 - 0.182,
      v1 + 0.186,
      teal,
    );
    fbox(
      out,
      'timber',
      frame,
      A - 0.223,
      B + 0.221,
      top + 0.168,
      top + 0.359,
      v0 - 0.224,
      v1 + 0.213,
      jade,
    );
    if (level > 0)
      for (let i = 0; i < 10; i++) {
        const u = A + ((B - A) * (i + 0.5)) / 10,
          d = v + s * 0.286;
        const a = d - 0.031,
          b = d + 0.032;
        fbox(
          out,
          'timber',
          frame,
          u - 0.058,
          u + 0.058,
          top + 0.156,
          top + 0.335,
          a,
          b,
          i % 2 ? ochre : softRed,
        );
        if (level > 1)
          fbox(
            out,
            'timber',
            frame,
            u - 0.024,
            u + 0.027,
            top + 0.189,
            top + 0.283,
            a - 0.005,
            b + 0.006,
            i % 2 ? lapis : gold,
          );
      }
  }
  const v = posts.front + 0.061;
  box(out, 'timber', -0.42, 0.42, low + 0.038, low + 2.414, v - 0.072, v + 0.012, maroon);
  for (const s of [-1, 1]) {
    const [a, b] = s === 1 ? [0.012, 0.352] : [-0.352, -0.012];
    box(out, 'grille', a, b, low + 0.12, low + 2.274, v + 0.009, v + 0.027, red);
    if (level > 1)
      box(
        out,
        'timber',
        s * 0.089 - 0.024,
        s * 0.089 + 0.025,
        low + 1.006,
        low + 1.064,
        v + 0.026,
        v + 0.056,
        dark,
      );
  }
  box(out, 'timber', -0.419, 0.42, 2.697, 2.919, v - 0.021, v + 0.078, dark);
  box(out, 'paint', -0.364, 0.364, 2.729, 2.887, v + 0.079, v + 0.086, plaqueBlack);
  if (level > 1)
    for (const [i, segments] of [
      [
        [
          [-0.263, 2.855],
          [-0.24, 2.812],
          [-0.182, 2.815],
        ],
        [
          [-0.264, 2.779],
          [-0.169, 2.778],
        ],
        [
          [-0.174, 2.85],
          [-0.142, 2.818],
          [-0.135, 2.765],
        ],
        [
          [-0.217, 2.818],
          [-0.218, 2.754],
        ],
      ],
      [
        [
          [0.136, 2.871],
          [0.104, 2.833],
          [0.169, 2.826],
        ],
        [
          [0.086, 2.809],
          [0.166, 2.813],
        ],
        [
          [0.149, 2.807],
          [0.141, 2.755],
        ],
        [
          [0.103, 2.771],
          [0.176, 2.776],
        ],
        [
          [0.209, 2.827],
          [0.313, 2.832],
        ],
        [
          [0.246, 2.851],
          [0.246, 2.753],
        ],
      ],
    ].entries())
      for (const segment of segments)
        for (let j = 1; j < segment.length; j++) {
          const [a, y] = segment[j - 1],
            [b, z] = segment[j],
            n = Math.hypot(b - a, z - y),
            e = ((y - z) * 0.0048) / n,
            h = ((b - a) * 0.0048) / n;
          face(
            out,
            'paint',
            [
              P(a - e, y - h, v + 0.088),
              P(b - e, z - h, v + 0.088),
              P(b + e, z + h, v + 0.088),
              P(a + e, y + h, v + 0.088),
            ],
            i ? gold : ochre,
            V(0, 1),
          );
        }
}
function marker(out, level) {
  const { stele, slab } = shape,
    { u, v, width, depth, height, baseHeight, bodyHeight } = stele,
    low = slab.top;
  const n = [6, 10, 16, 22][level];
  // The turtle and its carved cap are part of the one surviving monument in the shelter.
  const rounds = [
    { radius: 0.922, h: low + 0.043 },
    { radius: 1, h: low + 0.181 },
    { radius: 0.903, h: low + 0.391 },
    { radius: 0.626, h: low + 0.557 },
    { radius: 0.293, h: low + 0.687 },
  ];
  for (const [j, { radius, h }] of rounds.slice(0, -1).entries()) {
    const q = rounds[j + 1];
    for (let i = 0; i < n; i++) {
      const a = (i * Math.PI * 2) / n,
        b = ((i + 1) * Math.PI * 2) / n;
      const p = (angle, r, y) =>
        P(u + 0.758 * r * Math.cos(angle), y, v + 0.912 * r * Math.sin(angle));
      face(
        out,
        'stele',
        [p(a, radius, h), p(b, radius, h), p(b, q.radius, q.h), p(a, q.radius, q.h)],
        stone[(i + j * 2) % stone.length],
        [
          V(Math.cos((a + b) / 2), Math.sin((a + b) / 2))[0],
          0.4,
          V(Math.cos((a + b) / 2), Math.sin((a + b) / 2))[2],
        ],
      );
    }
  }
  for (const s of [-1, 1])
    for (const d of [-1, 1])
      box(
        out,
        'stele',
        u + s * 0.522 - 0.148,
        u + s * 0.522 + 0.147,
        low + 0.006,
        low + 0.236,
        v + d * 0.48 - 0.165,
        v + d * 0.48 + 0.135,
        stone[3],
      );
  const headSections = [
    { v: 0.682, y: 0.247, w: 0.288, h: 0.202 },
    { v: 0.926, y: 0.274, w: 0.24, h: 0.193 },
    { v: 1.169, y: 0.251, w: 0.171, h: 0.145 },
    { v: 1.244, y: 0.229, w: 0.073, h: 0.078 },
  ];
  const sides = [5, 7, 9, 12][level];
  for (const [i, section] of headSections.slice(0, -1).entries()) {
    const next = headSections[i + 1];
    for (let j = 0; j < sides; j++) {
      const a = (j * Math.PI * 2) / sides,
        b = ((j + 1) * Math.PI * 2) / sides,
        m = (a + b) / 2;
      const p = (s, t) => P(u + s.w * Math.cos(t), low + s.y + s.h * Math.sin(t), v + s.v);
      const normal = [V(Math.cos(m), 0.306)[0], Math.sin(m), V(Math.cos(m), 0.306)[2]];
      face(
        out,
        'stele',
        [p(section, a), p(section, b), p(next, b), p(next, a)],
        stone[(j + 2 * i) % stone.length],
        normal,
      );
    }
  }
  if (level > 1) {
    for (const s of [-1, 1])
      box(
        out,
        'stele',
        u + s * 0.135 - 0.042,
        u + s * 0.135 + 0.045,
        low + 0.342,
        low + 0.391,
        v + 1.113,
        v + 1.153,
        stone[3],
      );
  }
  const y = low + baseHeight,
    z = y + bodyHeight;
  box(
    out,
    'stele',
    u - width * 0.521,
    u + width * 0.522,
    low + 0.559,
    y + 0.042,
    v - depth * 0.617,
    v + depth * 0.616,
    stone[4],
  );
  box(
    out,
    'stele',
    u - width / 2,
    u + width / 2,
    y,
    z,
    v - depth / 2,
    v + depth / 2,
    rgb('7d776a'),
  );
  box(
    out,
    'stele',
    u - width * 0.544,
    u + width * 0.542,
    z - 0.009,
    z + 0.319,
    v - depth * 0.721,
    v + depth * 0.723,
    stone[2],
  );
  box(
    out,
    'stele',
    u - width * 0.457,
    u + width * 0.461,
    z + 0.31,
    low + height,
    v - depth * 0.668,
    v + depth * 0.67,
    stone[1],
  );
  if (level < 2) return;
  // Shallow tones suggest the surviving surface without making up a transcription.
  const count = level === 2 ? 20 : 34,
    cols = level === 2 ? 11 : 18;
  for (let r = 0; r < count; r++)
    for (let i = 0; i < cols; i++) {
      const x = u + width * (-0.443 + (0.886 * i) / (cols - 1)),
        h = y + 0.119 + ((bodyHeight - 0.229) * r) / count;
      const t = (i * 11 + r * 17) % 8;
      if (t < 2) continue;
      const d = v + depth * 0.5 + 0.002,
        w = 0.014 + 0.006 * (t % 3),
        tone = t % 2 ? rgb('5d584c') : rgb('706a5e');
      face(
        out,
        'stele',
        [
          P(x - w, h, d),
          P(x + w, h + 0.004, d),
          P(x + w * 0.8, h + 0.013, d),
          P(x - w * 0.62, h + 0.01, d),
        ],
        tone,
        V(0, 1),
      );
      if (t > 4)
        face(
          out,
          'stele',
          [
            P(x - 0.007, h - 0.009, d),
            P(x + 0.006, h - 0.01, d),
            P(x + 0.007, h + 0.028, d),
            P(x - 0.007, h + 0.029, d),
          ],
          tone,
          V(0, 1),
        );
    }
  for (const s of [-1, 1])
    for (let i = 0; i < 9; i++) {
      const a = i * 0.221,
        b = (i + 1) * 0.221,
        point = (r, t) =>
          P(u + s * (0.154 + r * Math.cos(t)), z + 0.16 + r * 0.71 * Math.sin(t), v + 0.188);
      face(
        out,
        'stele',
        [point(0.164, a), point(0.164, b), point(0.123, b), point(0.123, a)],
        stone[(i + 1) % stone.length],
        V(0, 1),
      );
    }
  for (const d of [-0.436, -0.163, 0.147, 0.438])
    for (const s of [-1, 1])
      for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI) / 3,
          b = ((i + 1) * Math.PI) / 3,
          point = (r, t) =>
            P(
              u + s * 0.372 + r * Math.cos(t),
              low + 0.513 - Math.abs(d) * 0.263,
              v + d + r * Math.sin(t),
            );
        face(
          out,
          'stele',
          [point(0.119, a), point(0.119, b), point(0.101, b), point(0.101, a)],
          stone[3],
          [0, 1, 0],
        );
      }
}
function build(out, level) {
  plinth(out, level);
  pavilion(out, level);
  canopy(out, level);
  marker(out, level);
}
export const buildSkyline = outward((out) => build(out, 0), { maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1), { maxTriangles: 4000 });
export const buildStreet = outward((out) => build(out, 2));
export const buildCloseup = outward((out) => build(out, 3));
export const buildMaster = buildCloseup;
