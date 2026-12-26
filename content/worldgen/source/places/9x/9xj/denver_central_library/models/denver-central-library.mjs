import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';

export const surfaces = {
  base: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.91 },
  wall: { slot: 'wall', graph: 'concrete_plain', roughness: 0.9 },
  stone: { slot: 'wall', graph: 'stone_limestone', roughness: 0.88 },
  copper: { slot: 'wall', graph: 'metal_standing_seam', roughness: 0.7 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.77 },
  membrane: { slot: 'roof', graph: 'membrane', roughness: 0.91 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.24 },
};
const tier = (detail, coarse, middle, fine) =>
  detail === 0 ? coarse : detail === 1 ? middle : fine;
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);

/** Horizontal polygon with holes; `y` may be a function of (x, z) for one sloping plane. */
function cap(out, slot, ring, y, paint, { holes = [], down = false } = {}) {
  const points = [ring, ...holes].flat();
  const starts = [];
  let count = ring.length;
  for (const hole of holes) {
    starts.push(count);
    count += hole.length;
  }
  const at = ([x, z]) => [x, typeof y === 'function' ? y(x, z) : y, z];
  const ids = earcut(points.flat(), starts);
  for (let i = 0; i < ids.length; i += 3) {
    const [a, b, c] = [points[ids[i]], points[ids[i + 1]], points[ids[i + 2]]];
    const up = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]) < 0;
    if (up !== down) tri(out, slot, at(a), at(b), at(c), paint);
    else tri(out, slot, at(a), at(c), at(b), paint);
  }
}

/** Walls of a footprint ring with its roof; `skip` lists wall numbers hidden by a neighbor. */
function prism(out, slot, ring, y0, y1, paint, options = {}) {
  const { roof = slot, roofPaint = paint, top = true, bottom = false, skip = [] } = options;
  const r = outwardRing(ring);
  r.forEach((a, i) => {
    const b = r[(i + 1) % r.length];
    if (skip.includes(i)) return;
    quad4(out, slot, [a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]], paint);
  });
  if (top) cap(out, roof, r, y1, roofPaint);
  if (bottom) cap(out, slot, r, y0, paint, { down: true });
}
const rect = (x0, z0, x1, z1) => [
  [x0, z1],
  [x1, z1],
  [x1, z0],
  [x0, z0],
];
const block = (out, slot, [x0, z0, x1, z1], y0, y1, paint, options) =>
  prism(out, slot, rect(x0, z0, x1, z1), y0, y1, paint, options);

/** `n` equal openings centered in the bays between u0 and u1. */
const bays = (n, u0, u1, item) =>
  Array.from({ length: n }, (_, i) => ({ ...item, u: u0 + ((i + 0.5) * (u1 - u0)) / n }));

/**
 * A wall from a to b with openings { u, w, y, h }: center along the wall, width, sill, height.
 * Near levels cut and recess them, the district level lays a pane on the wall, and the far level
 * joins the panes of a row into one band of the mean color. `join` names the side on which an
 * opening runs on into the next one.
 */
function wall(out, detail, slot, a, b, y0, y1, paint, openings = [], options = {}) {
  const F = wallFace(a, b);
  const { recess = 0.28, pane = 'glass', tint = glass, bar = frame } = options;
  const face = (s, u0, u1, v0, v1, d, color) =>
    quad4(out, s, F.P(u0, v0, d), F.P(u1, v0, d), F.P(u1, v1, d), F.P(u0, v1, d), color);
  if (detail < 2 || !openings.length) {
    face(slot, 0, F.length, y0, y1, 0, paint);
    if (detail === 1)
      for (const o of openings)
        face(o.pane ?? pane, o.u - o.w / 2, o.u + o.w / 2, o.y, o.y + o.h, 0.06, o.tint ?? tint);
    else if (detail === 0 && options.bands !== false) {
      const rows = new Map();
      for (const o of openings) {
        const key = `${o.y}:${o.h}`;
        rows.set(key, [...(rows.get(key) ?? []), o]);
      }
      for (const row of rows.values()) {
        const u0 = Math.min(...row.map((o) => o.u - o.w / 2)),
          u1 = Math.max(...row.map((o) => o.u + o.w / 2));
        const share = row.reduce((sum, o) => sum + o.w, 0) / (u1 - u0);
        face(
          slot,
          u0,
          u1,
          row[0].y,
          row[0].y + row[0].h,
          0.12,
          mix(paint, row[0].tint ?? tint, share),
        );
      }
    }
    return F;
  }
  const levels = [...new Set([y0, y1, ...openings.flatMap((o) => [o.y, o.y + o.h])])]
    .filter((y) => y >= y0 && y <= y1)
    .sort((p, q) => p - q);
  let from = y0,
    last;
  const strip = (v0, v1, cut) => {
    let u = 0;
    for (const o of cut) {
      if (o.u - o.w / 2 - u > 1e-3) face(slot, u, o.u - o.w / 2, v0, v1, 0, paint);
      u = o.u + o.w / 2;
    }
    if (F.length - u > 1e-3) face(slot, u, F.length, v0, v1, 0, paint);
  };
  for (let j = 0; j + 1 < levels.length; j++) {
    const cut = openings
      .filter((o) => o.y <= levels[j] + 1e-6 && o.y + o.h >= levels[j + 1] - 1e-6)
      .sort((p, q) => p.u - q.u);
    const same = last && cut.length === last.length && cut.every((o, i) => o === last[i]);
    if (last && !same) {
      strip(from, levels[j], last);
      from = levels[j];
    }
    last = cut;
  }
  strip(from, y1, last);
  for (const o of openings) {
    const d = -(o.recess ?? recess),
      u0 = o.u - o.w / 2,
      u1 = o.u + o.w / 2,
      v1 = o.y + o.h,
      side = o.side ?? paint;
    face(o.pane ?? pane, u0, u1, o.y, v1, d, o.tint ?? tint);
    quad4(out, slot, F.P(u0, o.y, 0), F.P(u0, o.y, d), F.P(u0, v1, d), F.P(u0, v1, 0), side);
    quad4(out, slot, F.P(u1, o.y, d), F.P(u1, o.y, 0), F.P(u1, v1, 0), F.P(u1, v1, d), side);
    if (o.join !== 'bottom')
      quad4(out, slot, F.P(u0, o.y, 0), F.P(u1, o.y, 0), F.P(u1, o.y, d), F.P(u0, o.y, d), side);
    if (o.join !== 'top')
      quad4(out, slot, F.P(u0, v1, d), F.P(u1, v1, d), F.P(u1, v1, 0), F.P(u0, v1, 0), side);
    const [nx, ny] = o.bars ?? [0, 0],
      t = o.bar ?? 0.05;
    for (let i = 1; i <= nx; i++) {
      const u = u0 + (o.w * i) / (nx + 1);
      face('trim', u - t, u + t, o.y, v1, d + 0.06, o.barTint ?? bar);
    }
    for (let i = 1; i <= ny; i++) {
      const v = o.y + (o.h * i) / (ny + 1);
      face('trim', u0, u1, v - t, v + t, d + 0.09, o.barTint ?? bar);
    }
  }
  return F;
}
const circle = (x, z, r, n, a0 = 0, turn = Math.PI * 2) =>
  Array.from({ length: n + (turn < 6.28 ? 1 : 0) }, (_, i) => {
    const a = a0 + (turn * i) / n;
    return [x + r * Math.cos(a), z + r * Math.sin(a)];
  });
// Meters east (x) and south (z) of the placement anchor, the frame of the mapped building parts.
const lime = rgb('d2c9b8'),
  hoyt = rgb('d6c8ab'),
  drumRed = rgb('bf7655'),
  slabRed = rgb('a75f4c'),
  towerRed = rgb('b76b54'),
  olive = rgb('727769'),
  sage = rgb('8d958c'),
  sageTower = rgb('a3a38b'),
  copper = rgb('5a443f'),
  bronze = rgb('443a36'),
  plinth = rgb('a08d7f'),
  lintel = rgb('a8452f'),
  roofPaint = rgb('ddd8cb'),
  darkGranite = rgb('4b5450'),
  spandrel = rgb('7f8a83'),
  glass = rgb('4c6472'),
  shade = rgb('3b4145'),
  frame = rgb('6f7f7c');
const G = -2.4;
const FLOOR = 4.32;

/** Graves's typical bay: a small square window over a tall one whose upper part is a panel. */
const upperBay = (n, u0, u1) => [
  ...bays(n, u0, u1, { w: 1.62, y: 17.75, h: 1.6, bars: [1, 1] }),
  ...bays(n, u0, u1, { w: 1.62, y: 13.3, h: 1.75, bars: [1, 1], join: 'top' }),
  ...bays(n, u0, u1, {
    w: 1.62,
    y: 15.05,
    h: 2.1,
    tint: spandrel,
    pane: 'wall',
    recess: 0.2,
    join: 'bottom',
  }),
];
const flat = (out, slot, p, paint) => {
  for (let i = 1; i + 1 < p.length; i++) tri(out, slot, p[0], p[i], p[i + 1], paint);
};

function hoytWing(out, detail) {
  const W = (a, b, y0, y1, w, o) => wall(out, detail, 'stone', a, b, y0, y1, hoyt, w, o);
  const tall = { w: 4.7, y: 1.5, h: 6.6, bars: [4, 2], bar: 0.07, recess: 0.45 };
  const small = { w: 1.15, y: 8.95, h: 1.4, bars: [0, 1] };
  const low = [
    [6.1, -44.7],
    [-31.2, -44.7],
    [-31.2, -13],
    [31.3, -13],
    [31.3, -44.7],
    [28.3, -44.7],
  ];
  W([6.1, -44.7], [-31.2, -44.7], G, 10.85, [...bays(4, 2, 26, tall), ...bays(4, 2, 26, small)]);
  W([-31.2, -44.7], [-31.2, -13], G, 10.85, [...bays(2, 17, 30, tall), ...bays(4, 16, 30, small)]);
  W([31.3, -13], [31.3, -44.7], G, 10.85, [...bays(4, 2, 27, tall), ...bays(4, 2, 27, small)]);
  W([31.3, -44.7], [28.3, -44.7], G, 10.85);
  W([28.3, -44.7], [6.1, -44.7], 7.6, 10.85);
  cap(out, 'membrane', low, 10.85, roofPaint);
  // Rounded reading room to the north: glass between stone piers.
  const bow = [
    [28.3, -44.7],
    ...circle(17.2, -54.4, 11.1, tier(detail, 6, 8, 8), 0, -Math.PI),
    [6.1, -44.7],
  ];
  for (let i = 0; i + 1 < bow.length; i++) {
    const n = Math.hypot(bow[i + 1][0] - bow[i][0], bow[i + 1][1] - bow[i][1]);
    W(bow[i], bow[i + 1], G, 7.8, [
      { u: n / 2, w: n - 1.1, y: 0.95, h: 5.1, bars: [n > 6 ? 5 : 2, 2], bar: 0.07, recess: 0.4 },
    ]);
  }
  cap(out, 'membrane', bow, 7.8, roofPaint);
  const upper = { w: 2.6, y: 12.6, h: 1.2, bars: [2, 0] };
  const u = rect(-24.3, -38.2, 25, -13);
  W(u[3], u[0], 10.85, 14.9, bays(3, 2, 23, upper));
  W(u[2], u[3], 10.85, 14.9, bays(6, 2, 47, upper));
  W(u[1], u[2], 10.85, 14.9, bays(3, 2, 23, upper));
  cap(out, 'membrane', u, 14.9, roofPaint);
  if (detail) {
    // Dark granite plinth along the wing.
    for (const [a, b] of [
      [
        [6.1, -44.82],
        [-31.22, -44.82],
      ],
      [
        [-31.22, -44.82],
        [-31.22, -13],
      ],
      [
        [31.42, -13],
        [31.42, -44.82],
      ],
    ])
      wall(out, 0, 'base', a, b, G, 1.15, darkGranite);
  }
}

/** Copper entrance pavilion on the west side: a cross with sloped, round-windowed corners. */
function pavilion(out, detail) {
  const [cx, cz] = [-40.6, -28.65],
    r = 6.08,
    s = 2.45;
  block(out, 'copper', [cx - s, cz - r, cx + s, cz + r], G, 8.7, copper);
  block(out, 'copper', [cx - r, cz - s, cx - s, cz + s], G, 8.7, copper);
  block(out, 'copper', [cx + s, cz - s, cx + r, cz + s], G, 8.7, copper);
  block(out, 'copper', [-34.52, -30.6, -31.2, -26.6], G, 3.3, copper);
  prism(
    out,
    'copper',
    [
      [-34.7, -26],
      [-31.9, -23.3],
      [-34.9, -20.2],
      [-37.8, -23],
    ],
    G,
    3.2,
    copper,
  );
  const round = (F, u, y, d, tilt = 0) => {
    const n = detail === 2 ? 20 : 10;
    const ring = (q, e) =>
      Array.from({ length: n }, (_, i) => {
        const t = (2 * Math.PI * i) / n;
        return F.P(u + q * Math.cos(t), y + q * Math.sin(t), e);
      });
    const outer = ring(1.4, d),
      inner = ring(1.12, d),
      back = ring(1.4, d - 0.35 - tilt);
    flat(out, 'glass', ring(1.12, d - 0.08), rgb('9fb4bd'));
    for (let i = 0; i < n; i++) {
      const k = (i + 1) % n;
      quad4(out, 'trim', outer[i], outer[k], inner[k], inner[i], bronze);
      quad4(out, 'trim', back[i], back[k], outer[k], outer[i], bronze);
    }
  };
  for (const [sx, sz] of [
    [-1, -1],
    [-1, 1],
    [1, 1],
    [1, -1],
  ]) {
    const a = [cx + sx * r, cz + sz * s],
      b = [cx + sx * s, cz + sz * r],
      m = [cx + sx * s, cz + sz * s];
    const [p, q] = sx * sz > 0 ? [b, a] : [a, b];
    const F = wallFace(p, q);
    quad4(out, 'copper', F.P(0, G), F.P(F.length, G), F.P(F.length, 3.1), F.P(0, 3.1), copper);
    tri(out, 'copper', F.P(0, 3.1), F.P(F.length, 3.1), [m[0], 8.4, m[1]], copper);
    if (detail && sx < 0) {
      round(F, F.length / 2, 6.1, -0.75, 1);
      wall(
        out,
        0,
        'glass',
        F.P(1.6, 0, 0.07).filter((_, i) => i !== 1),
        F.P(F.length - 1.6, 0, 0.07).filter((_, i) => i !== 1),
        0.3,
        2.7,
        rgb('7fa3a8'),
      );
    }
  }
  if (detail)
    for (const [a, b] of [
      [
        [cx - r, cz - s],
        [cx - r, cz + s],
      ],
      [
        [cx + s, cz - r],
        [cx - s, cz - r],
      ],
      [
        [cx - s, cz + r],
        [cx + s, cz + r],
      ],
    ]) {
      const F = wallFace(a, b);
      round(F, s, 6.2, 0.16);
      quad4(
        out,
        'glass',
        F.P(s - 1.25, 0.3, 0.06),
        F.P(s + 1.25, 0.3, 0.06),
        F.P(s + 1.25, 2.9, 0.06),
        F.P(s - 1.25, 2.9, 0.06),
        rgb('7fa3a8'),
      );
    }
}

/** The long terracotta-colored slab with the gray block and penthouses over it. */
function slab(out, detail) {
  const W = (a, b, y0, y1, w, o) => wall(out, detail, 'wall', a, b, y0, y1, slabRed, w, o);
  const rows = (n, u0, u1, k0, k1) =>
    Array.from({ length: k1 - k0 }, (_, k) =>
      bays(n, u0, u1, { w: 1.7, y: 26.3 - (k0 + k) * FLOOR, h: 1.55, bars: [1, 1] }),
    ).flat();
  const ring = [
    [-48.9, 13],
    [-48.9, -12.95],
    [31.3, -12.95],
    [31.4, 14.9],
    [25.5, 14.9],
    [25.5, 7.1],
    [9.8, 7.1],
    [9.8, 3.9],
    [-26.5, 3.9],
    [-26.5, 7.2],
    [-42.7, 7.2],
    [-42.7, 13],
  ];
  // North: three rows over the whole length, and the lower floors where the old wing ends.
  W([31.3, -12.95], [-48.9, -12.95], 10.8, 30.5, rows(26, 1, 79.2, 0, 3));
  W([-31.2, -12.95], [-48.9, -12.95], G, 10.8, [
    ...bays(5, 0.6, 17.1, { w: 1.7, y: 9, h: 1.55, bars: [1, 1] }),
    ...bays(5, 0.6, 17.1, { w: 1.7, y: 1, h: 6, bars: [1, 4] }),
  ]);
  const end = [
    ...rows(2, 0.8, 6.4, 0, 5),
    ...bays(2, 0.8, 6.4, { w: 1.2, y: 0.8, h: 6.8, bars: [1, 5] }),
  ];
  W([-48.9, -12.95], [-48.9, -6], G, 30.5, end);
  W([-48.9, 5.8], [-48.9, 13], G, 30.5, end);
  W([-48.9, 13], [-42.7, 13], G, 30.5);
  W([31.4, 14.9], [31.4, 5.5], G, 30.5, [
    ...rows(2, 1, 8.4, 0, 5),
    ...bays(2, 1, 8.4, { w: 2, y: 0.8, h: 7, bars: [1, 4] }),
  ]);
  W([31.4, -5.3], [31.3, -12.95], G, 30.5, [
    ...rows(2, 0.6, 7, 0, 5),
    ...bays(2, 0.6, 7, { w: 2, y: 0.8, h: 7, bars: [1, 4] }),
  ]);
  W([31.4, 5.5], [31.4, -5.3], G, 30.5, bays(3, 1.4, 9.4, { w: 2.2, y: 0.6, h: 8, bars: [1, 5] }), {
    bands: false,
  });
  W([25.5, 14.9], [31.4, 14.9], 21.3, 30.5, rows(2, 0.5, 5.4, 0, 2));
  cap(out, 'membrane', ring, 30.5, roofPaint);
  block(out, 'wall', [-18, -5.2, 1, 3.9], 30.5, 33.4, slabRed, { roof: 'membrane', roofPaint });
  // Gray-green volume rising behind the roof of the old wing.
  const P = rect(-18.6, -19, 1.3, -12.95);
  const lights = (n, u1) => [
    ...bays(n, 0.3, u1, { w: 2.5, y: 22.2, h: 2.7, bars: [2, 2] }),
    ...bays(n, 0.3, u1, { w: 2.5, y: 17.6, h: 3.2, bars: [2, 2] }),
  ];
  wall(out, detail, 'wall', P[2], P[3], 14.9, 26.1, sage, lights(6, 19.6));
  wall(out, detail, 'wall', P[3], P[0], 14.9, 26.1, sage, lights(2, 5.8));
  wall(out, detail, 'wall', P[1], P[2], 14.9, 26.1, sage, lights(2, 5.8));
  cap(out, 'membrane', P, 26.1, roofPaint);
  // Olive-gray blocks either side of the round tower.
  prism(
    out,
    'wall',
    [
      [-42.8, 21.2],
      [-42.7, 7.2],
      [-26.5, 7.2],
      [-26.5, 3.9],
      [9.8, 3.9],
      [9.8, 6.9],
      [25.4, 6.9],
      [25.6, 21.2],
      [8.8, 21.2],
      [8.8, 16.4],
      [6, 16.4],
      [6, 11.4],
      [-22.9, 11.4],
      [-22.9, 16.5],
      [-25.6, 16.5],
      [-25.5, 21.2],
    ],
    G,
    35.1,
    olive,
    { roof: 'membrane', roofPaint },
  );
  if (detail === 2)
    for (const [a, b, u, y] of [
      [[25.5, 15], [25.4, 6.9], 4, 28],
      [[25.5, 15], [25.4, 6.9], 6, 24],
      [[-42.8, 21.2], [-25.5, 21.2], 9, 23.5],
      [[8.8, 21.2], [25.6, 21.2], 3, 23.5],
      [[8.8, 21.2], [25.6, 21.2], 7, 28.5],
    ]) {
      const F = wallFace(a, b);
      quad4(
        out,
        'glass',
        F.P(u, y, 0.05),
        F.P(u + 0.55, y, 0.05),
        F.P(u + 0.55, y + 1.7, 0.05),
        F.P(u, y + 1.7, 0.05),
        shade,
      );
    }
}

/** Limestone street blocks over an arcade, along 13th Avenue. */
function southBlocks(out, detail) {
  const W = (a, b, y0, y1, w, o) => wall(out, detail, 'stone', a, b, y0, y1, lime, w, o);
  const row = { w: 1.62, y: 9.45, h: 1.65, bars: [1, 1] };
  const [x0, x1, z0, z1] = [-42.8, 24.8, 21.2, 41.2],
    sBay = (x1 - x0) / 22,
    wBay = (z1 - z0) / 7;
  cap(
    out,
    'base',
    [
      [x0, z1],
      [x1, z1],
      [x1, z0],
      [x0, z0],
    ],
    0.16,
    rgb('b9b0a3'),
  );
  W([x0, z1], [x1, z1], 8.8, 12.5, bays(22, 0, x1 - x0, row));
  W([x0, z0], [x0, z1], 8.8, 12.5, bays(7, 0, z1 - z0, row));
  // Piers of the arcade with their red lintels, and the glazed wall behind them.
  const pier = (x, z, w, d) => {
    block(out, 'stone', [x - w / 2, z - d / 2, x + w / 2, z + d / 2], G, 1.2, plinth, {
      top: false,
    });
    block(out, 'stone', [x - w / 2, z - d / 2, x + w / 2, z + d / 2], 1.2, 8.8, lime, {
      top: false,
    });
  };
  if (detail) {
    for (let i = 0; i <= 22; i++) {
      const edge = i === 0 ? 0.78 : i === 22 ? -0.83 : 0;
      pier(x0 + i * sBay + edge, z1 - 0.78, 1.56, 1.56);
    }
    for (let i = 0; i < 7; i++) pier(x0 + 0.78, z0 + i * wBay + (i ? 0 : 0.78), 1.56, 1.5);
    wall(out, 0, 'trim', [x0 + 0.4, z1 - 0.45], [x1 - 0.4, z1 - 0.45], 7.8, 8.8, lintel);
    wall(out, 0, 'trim', [x0 + 0.45, z0], [x0 + 0.45, z1 - 0.4], 7.8, 8.8, lintel);
    cap(
      out,
      'stone',
      [
        [x0, z1],
        [x1, z1],
        [x1, z0],
        [x0, z0],
      ],
      8.8,
      lime,
      { down: true },
    );
    const inner = { w: 1.9, y: 0.6, h: 7.4, bars: [1, 4], pane: 'glass', recess: 0.12 };
    wall(
      out,
      detail,
      'wall',
      [x0 + 3.2, z1 - 3.3],
      [x1, z1 - 3.3],
      G,
      8.8,
      bronze,
      bays(21, 0.6, 64, inner),
    );
    wall(
      out,
      detail,
      'wall',
      [x0 + 3.2, z0],
      [x0 + 3.2, z1 - 3.3],
      G,
      8.8,
      bronze,
      bays(6, 0.4, 16.4, inner),
    );
  } else {
    wall(out, 0, 'stone', [x0, z1], [x1, z1], G, 8.8, mix(lime, shade, 0.45));
    wall(out, 0, 'stone', [x0, z0], [x0, z1], G, 8.8, mix(lime, shade, 0.45));
  }
  cap(out, 'membrane', rect(-25.5, 11.4, 8.8, z1), 12.5, roofPaint);
  // West block.
  W([x0, z0], [x0, z1], 12.5, 21.5, upperBay(7, 0, 20));
  W([x0, z1], [-25.5, z1], 12.5, 21.5, upperBay(5, 0, 17));
  W([-25.5, z1], [-25.5, z0], 12.5, 21.5, detail ? upperBay(5, 1, 17) : []);
  cap(out, 'membrane', rect(x0, z0, -25.5, z1), 21.5, roofPaint);
  // East block with its gray-green corner towards Broadway.
  W([8.8, z1], [x1, z1], 12.5, 21.5, upperBay(5, 0, 16));
  W([8.8, z0], [8.8, z1], 12.5, 21.5, detail ? upperBay(5, 1, 17) : []);
  W([x1, z1], [x1, 27.8], G, 21.5, [
    ...upperBay(4, 0.6, 13),
    ...bays(4, 0.6, 13, { ...row, w: 1.9 }),
    ...bays(4, 0.6, 13, { w: 1.9, y: 3.2, h: 4.6, bars: [1, 2], join: 'top' }),
    ...bays(4, 0.6, 13, {
      w: 1.9,
      y: 7.8,
      h: 1,
      tint: lintel,
      pane: 'trim',
      recess: 0.12,
      join: 'bottom',
    }),
  ]);
  const S = (a, b, w) => wall(out, detail, 'wall', a, b, G, 21.5, sage, w);
  S(
    [x1, 27.8],
    [31.5, 27.8],
    [18.3, 14, 9.4, 1.2].flatMap((y) =>
      bays(2, 0.6, 6, { w: 1, y, h: y < 2 ? 6.6 : 1.7, bars: [0, y < 2 ? 3 : 1] }),
    ),
  );
  S(
    [31.5, 27.8],
    [31.4, 14.9],
    [
      ...bays(6, 0.4, 12.5, { w: 1.05, y: 18.3, h: 1.6, bars: [0, 1] }),
      ...bays(6, 0.4, 12.5, { w: 1.05, y: 14, h: 1.9, bars: [0, 1] }),
      ...bays(3, 0.4, 12.5, { w: 2.7, y: 9.2, h: 2, bars: [2, 1] }),
      ...bays(3, 0.4, 12.5, { w: 2.7, y: 0.9, h: 6.8, bars: [3, 5] }),
    ],
  );
  cap(
    out,
    'membrane',
    [
      [31.5, 27.8],
      [x1, 27.8],
      [x1, z1],
      [8.8, z1],
      [8.8, z0],
      [25.5, z0],
      [25.5, 14.9],
      [31.4, 14.9],
    ],
    21.5,
    roofPaint,
  );
}

/** Round terracotta tower with the copper-clad crown on slanting struts. */
function roundTower(out, detail) {
  const [cx, cz, r] = [-8.35, 25.9, 13.1];
  const n = tier(detail, 14, 22, 44);
  const open = (y) => ({ w: 1.62, y, h: 1.7, bars: [1, 1] });
  for (let i = 0; i < n; i++) {
    const a = -(2 * Math.PI * (i - 0.5)) / n,
      b = -(2 * Math.PI * (i + 0.5)) / n;
    const mid = Math.sin((a + b) / 2);
    if (mid < -0.8) continue; // inside the gray block
    const p = (t) => [cx + r * Math.cos(t), cz + r * Math.sin(t)];
    const windows = [25.75, 21.43, 17.11, 12.9].map((y) => ({
      ...open(y),
      u: r * Math.sin(Math.PI / n),
    }));
    if (detail === 0) {
      const f = wall(out, 0, 'wall', p(a), p(b), 12.4, 30.3, drumRed);
      for (const y of [25.75, 21.43, 17.11, 12.9])
        quad4(
          out,
          'wall',
          f.P(0, y, 0.12),
          f.P(f.length, y, 0.12),
          f.P(f.length, y + 1.7, 0.12),
          f.P(0, y + 1.7, 0.12),
          mix(drumRed, glass, 0.45),
        );
    } else
      wall(
        out,
        detail,
        'wall',
        p(a),
        p(b),
        12.4,
        30.3,
        drumRed,
        detail === 1 || i % 2 === 0 ? windows : [],
      );
  }
  const m = tier(detail, 14, 22, 44);
  cap(out, 'wall', circle(cx, cz, r, m), 30.3, drumRed);
  const core = circle(cx, cz, 9, tier(detail, 8, 16, 16), Math.PI / 16);
  prism(out, 'wall', core, 30.3, 39.9, rgb('94503c'), { top: false });
  if (detail)
    outwardRing(core).forEach((a, i, all) => {
      const F = wallFace(a, all[(i + 1) % all.length]);
      for (const y of [31.6, 34.4, 37.2])
        for (const u of detail === 2 ? [0.6, 1.45, 2.3, 3] : [1.75])
          quad4(
            out,
            'glass',
            F.P(u - 0.2, y, 0.06),
            F.P(u + 0.2, y, 0.06),
            F.P(u + 0.2, y + 2, 0.06),
            F.P(u - 0.2, y + 2, 0.06),
            shade,
          );
    });
  const q = 14.6;
  block(out, 'trim', [cx - q, cz - q, cx + q, cz + q], 40.15, 40.85, bronze, { bottom: true });
  block(out, 'trim', [cx - q + 1, cz - q + 1, cx + q - 1, cz + q - 1], 39.6, 40.15, bronze, {
    top: false,
    bottom: true,
  });
  cap(
    out,
    'membrane',
    rect(cx - q + 0.5, cz - q + 0.5, cx + q - 0.5, cz + q - 0.5),
    40.9,
    roofPaint,
  );
  const t = q - 1.5;
  for (let k = 0; k < 4; k++) {
    const turn = (k * Math.PI) / 2,
      c = Math.round(Math.cos(turn)),
      s = Math.round(Math.sin(turn));
    const at = (u, v, y) => [cx + u * c - v * s, y, cz + u * s + v * c];
    const strut = (from, to, w = 0.62) =>
      beam(out, 'trim', at(from[0], from[1], 29.9), at(to[0], to[1], 39.7), w, w * 1.15, bronze);
    const e = 12.5,
      d = e * Math.SQRT1_2;
    if (detail === 0) {
      strut([d, d], [t, t], 1.1);
      strut([e, 0], [t, -3.6], 0.9);
      strut([e, 0], [t, 3.6], 0.9);
      continue;
    }
    strut([d, d], [t, t], 0.8);
    strut([d + 0.5, d - 0.5], [t, 8.2]);
    strut([d - 0.5, d + 0.5], [8.2, t]);
    for (const j of [-1, 1]) {
      strut([e - 0.05, j * 0.9], [t, j * 2.1]);
      strut([e - 0.1, j * 1.5], [t, j * 5.2]);
    }
  }
}

/** Tower with the stone pyramid at the west end, and the small round stair tower beside it. */
function westTowers(out, detail) {
  const [x0, x1, z0, z1] = [-60.9, -48.9, -6, 5.8];
  const face = [
    ...[17.2, 21.52, 25.84].flatMap((y) => [
      ...bays(3, 0.7, 11.1, { w: 1.95, y, h: 1.25, bars: [1, 1], recess: 0.45, join: 'top' }),
      ...bays(3, 0.7, 11.1, {
        w: 1.95,
        y: y + 1.25,
        h: 2.1,
        tint: rgb('6d7263'),
        pane: 'wall',
        recess: 0.45,
        join: 'bottom',
      }),
    ]),
    ...bays(3, 0.7, 11.1, { w: 1.95, y: 12.9, h: 1.25, bars: [1, 1], recess: 0.45, join: 'top' }),
    ...bays(3, 0.7, 11.1, {
      w: 1.95,
      y: 14.15,
      h: 2.1,
      tint: rgb('6d7263'),
      pane: 'wall',
      recess: 0.45,
      join: 'bottom',
    }),
    { u: 5.9, w: 7, y: 0.5, h: 7.4, bars: [2, 3], recess: 0.5, tint: shade },
  ];
  const W = (a, b, w) => wall(out, detail, 'stone', a, b, G, 31.2, sageTower, w);
  W([x0, z0], [x0, z1], face);
  W([x0, z1], [x1, z1], face);
  W([x1, z0], [x0, z0], face);
  wall(out, 0, 'stone', [x1, z1], [x1, z0], 30.5, 31.2, sageTower);
  const top = [(x0 + x1) / 2, 44.5, (z0 + z1) / 2];
  const eave = rect(x0 - 0.1, z0 - 0.1, x1 + 0.1, z1 + 0.1);
  eave.forEach((a, i) => {
    const b = eave[(i + 1) % 4];
    tri(out, 'stone', [a[0], 31.2, a[1]], [b[0], 31.2, b[1]], top, sageTower);
    if (detail < 2) return;
    // Small square openings in rows of four, three, two and one.
    const F = wallFace(a, b),
      rise = 13.3,
      run = F.length / 2;
    [4, 3, 2, 1].forEach((n, j) => {
      const y = 33 + j * 2.7;
      for (let k = 0; k < n; k++) {
        const u = run + (k - (n - 1) / 2) * 2.15;
        const p = (du, dy) => F.P(u + du, y + dy, 0.05 - ((y + dy - 31.2) / rise) * run);
        quad4(out, 'glass', p(-0.36, 0), p(0.36, 0), p(0.36, 0.62), p(-0.36, 0.62), shade);
      }
    });
  });
  cap(out, 'stone', eave, 31.2, sageTower, { down: true });
  const [cx, cz, r] = [-47.1, 17.2, 3.75],
    n = tier(detail, 8, 12, 24);
  for (let i = 0; i < n; i++) {
    const a = -(2 * Math.PI * (i - 0.5)) / n,
      b = -(2 * Math.PI * (i + 0.5)) / n;
    const p = (t) => [cx + r * Math.cos(t), cz + r * Math.sin(t)];
    const u = r * Math.sin(Math.PI / n);
    const cut = [
      { u, w: 0.86, y: 24.1, h: 0.85 },
      { u, w: 0.86, y: 22.1, h: 1.55 },
      { u, w: 0.86, y: 17.8, h: 1.7 },
      { u, w: 0.86, y: 13.5, h: 1.7 },
      { u, w: 0.86, y: 9.2, h: 1.7 },
      { u, w: 0.86, y: 0.9, h: 6.9, bars: [0, 6] },
    ];
    wall(
      out,
      detail,
      'stone',
      p(a),
      p(b),
      G,
      26,
      sage,
      detail && i % (n / 12 === 2 ? 3 : 2) === 0 ? cut : [],
    );
  }
  cap(out, 'membrane', circle(cx, cz, r, n, Math.PI / n), 26, roofPaint);
}

/** Broadway tower standing on four legs over the east entrance. */
function eastTower(out, detail) {
  const [x0, x1, z0, z1] = [31.4, 41.9, -5.3, 5.5];
  const group = (u) => [
    ...[13.1, 17.42, 21.74].flatMap((y) =>
      bays(3, u - 2.7, u + 2.7, { w: 1.4, y, h: 1.75, bars: [1, 1] }),
    ),
    ...[26.15, 28.45, 30.75].flatMap((y) =>
      bays(3, u - 2.7, u + 2.7, { w: 1.4, y, h: 1.5, bars: [1, 1] }),
    ),
  ];
  const W = (a, b, w) => wall(out, detail, 'wall', a, b, 12.2, 35.1, towerRed, w);
  W([x1, z1], [x1, z0], group(5.4));
  W([x0, z1], [x1, z1], group(5.25));
  W([x1, z0], [x0, z0], group(5.25));
  wall(out, 0, 'wall', [x0, z0], [x0, z1], 30.5, 35.1, towerRed);
  cap(out, 'membrane', rect(x0, z0, x1, z1), 35.1, roofPaint);
  if (detail)
    for (const [a, b, u] of [
      [[x1, z1], [x1, z0], 5.4],
      [[x0, z1], [x1, z1], 5.25],
      [[x1, z0], [x0, z0], 5.25],
    ]) {
      const F = wallFace(a, b);
      for (const [y, h, d, w] of [
        [24.3, 0.95, 0.8, 3.2],
        [27.8, 0.3, 0.35, 2.75],
        [30.1, 0.3, 0.35, 2.75],
      ]) {
        const p = (du, dy, e) => F.P(u + du, y + dy, e);
        quad4(out, 'wall', p(-w, 0, d), p(w, 0, d), p(w, h, d), p(-w, h, d), towerRed);
        quad4(out, 'wall', p(-w, h, d), p(w, h, d), p(w, h, 0), p(-w, h, 0), towerRed);
        quad4(out, 'wall', p(-w, 0, 0), p(w, 0, 0), p(w, 0, d), p(-w, 0, d), towerRed);
        quad4(out, 'wall', p(-w, 0, 0), p(-w, 0, d), p(-w, h, d), p(-w, h, 0), towerRed);
        quad4(out, 'wall', p(w, 0, d), p(w, 0, 0), p(w, h, 0), p(w, h, d), towerRed);
      }
    }
  block(out, 'wall', [x0, z0 + 0.25, x1 - 0.25, z1 - 0.25], 10.4, 12.2, olive, {
    top: false,
    bottom: true,
  });
  cap(out, 'wall', rect(x0, z0, x1, z1), 12.2, towerRed, { down: true });
  for (const x of [x1 - 1.75, x0])
    for (const z of [z0, z1 - 1.8])
      block(out, 'wall', [x, z, x + 1.75, z + 1.8], G, 12.2, towerRed, { top: false });
}

function make(out, detail) {
  hoytWing(out, detail);
  pavilion(out, detail);
  slab(out, detail);
  southBlocks(out, detail);
  roundTower(out, detail);
  westTowers(out, detail);
  eastTower(out, detail);
}
export const buildSkyline = (out) => make(out, 0);
export const buildDistrict = (out) => make(out, 1);
export const buildMaster = (out) => make(out, 2);
