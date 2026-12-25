import {
  lathe,
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_limestone', roughness: 0.9 },
  base: { slot: 'foundation', graph: 'stone_granite', roughness: 0.9 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.62 },
  gravel: { slot: 'roof', graph: 'membrane', roughness: 0.92 },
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

// Meters from the axis of the tower: +z is the 12th Avenue side (south), +x east. Level 0 is the
// lawn beside the wings.
const stone = rgb('d2d2cb'),
  carved = rgb('a9aaa3'),
  granite = rgb('aeaea7'),
  roofing = rgb('9b9c98'),
  glass = rgb('4a5a66'),
  frame = rgb('2f3436'),
  spandrel = rgb('3a3b3e'),
  gold = rgb('b98a35'),
  numeral = rgb('8a3a30'),
  flag = rgb('c8312f');
const G = -4;
// Window heads of the floors, from the top of the tower down.
const HEADS = [37.2, 33.85, 30.5, 27.15, 23.95, 20.75, 17.6, 14.55, 11.7, 8.45, 5.25];
const LIGHT = 2.05;

/** Axis-parallel wall line facing south, north, west or east between p < q. */
const line = (side, at, p, q) =>
  ({
    S: [
      [p, at],
      [q, at],
    ],
    N: [
      [q, at],
      [p, at],
    ],
    W: [
      [at, p],
      [at, q],
    ],
    E: [
      [at, q],
      [at, p],
    ],
  })[side];

/**
 * Wall with window columns { c, w, to, from }: axis in plan coordinates, width, head and foot.
 * Dark metal panels separate the floors of a column. `extra` holds single openings.
 */
function side(
  out,
  detail,
  dir,
  at,
  p,
  q,
  y0,
  y1,
  columns = [],
  { extra = [], frieze = 0, singles = false, by = 0 } = {},
) {
  const [a, b] = line(dir, at, p, q),
    U = (c) => (dir === 'N' || dir === 'E' ? q - c : c - p);
  const plan = columns.map(({ c, w = 1.2, to, from }) => ({ u: U(c), w, y: from, h: to - from }));
  const heads = HEADS.map((h) => h + by);
  const rowsOf = (o) => heads.filter((h) => h <= o.y + o.h + 0.01 && h - 0.5 > o.y);
  const openings = singles
    ? plan.flatMap((o) =>
        rowsOf(o).map((h) => ({
          u: o.u,
          w: o.w,
          y: Math.max(o.y, h - LIGHT),
          h: Math.min(LIGHT, h - o.y),
          bars: [0, 1],
          bar: 0.04,
        })),
      )
    : plan;
  const F = wall(
    out,
    detail,
    'stone',
    a,
    b,
    y0,
    y1,
    stone,
    detail ? [...openings, ...extra.map((o) => ({ ...o, u: U(o.c) }))] : [],
    { recess: 0.42 },
  );
  const put = (slot, u0, u1, v0, v1, d, paint) =>
    quad4(out, slot, F.P(u0, v0, d), F.P(u1, v0, d), F.P(u1, v1, d), F.P(u0, v1, d), paint);
  if (!detail) {
    for (const o of plan)
      put(
        'stone',
        o.u - o.w / 2,
        o.u + o.w / 2,
        o.y,
        o.y + o.h,
        0.12,
        singles ? mix(stone, glass, 0.62) : mix(glass, spandrel, 0.4),
      );
  } else if (!singles)
    for (const o of plan) {
      const [l, r] = [o.u - o.w / 2, o.u + o.w / 2],
        near = detail === 2;
      for (const h of rowsOf(o)) {
        const top = Math.max(o.y, h - LIGHT),
          next = heads[heads.indexOf(h) + 1] ?? o.y;
        if (top - 0.2 > o.y)
          put('trim', l, r, Math.max(o.y, next), top, near ? -0.34 : 0.11, spandrel);
        if (near) {
          put('trim', l, r, h - LIGHT / 2 - 0.05, h - LIGHT / 2 + 0.05, -0.35, frame);
          if (top - 0.2 > o.y)
            for (const k of [0.3, 0.5, 0.7])
              put(
                'trim',
                l + o.w * k - 0.05,
                l + o.w * k + 0.05,
                Math.max(o.y, next) + 0.08,
                top - 0.12,
                -0.3,
                frame,
              );
        }
      }
    }
  if (detail && frieze) {
    // Carved band under the coping: a row of slanted leaves.
    const [lo, hi] = [y1 - 0.72, y1 - 0.2];
    if (detail === 1) put('stone', 0.15, F.length - 0.15, lo, hi, 0.05, mix(stone, carved, 0.6));
    else {
      put('stone', 0.15, F.length - 0.15, lo, hi, 0.035, mix(stone, carved, 0.35));
      const n = Math.max(1, Math.round((F.length - 0.4) / 1));
      for (let i = 0; i < n; i++) {
        const s = 0.2 + (i * (F.length - 0.4)) / n,
          w = (F.length - 0.4) / n;
        tri(
          out,
          'stone',
          F.P(s + w * 0.08, lo + 0.05, 0.07),
          F.P(s + w * 0.62, lo + 0.05, 0.07),
          F.P(s + w * 0.08, hi - 0.05, 0.07),
          carved,
        );
        tri(
          out,
          'stone',
          F.P(s + w * 0.42, hi - 0.05, 0.07),
          F.P(s + w * 0.86, lo + 0.12, 0.07),
          F.P(s + w * 0.92, hi - 0.05, 0.07),
          carved,
        );
      }
    }
  }
  return { F, U, put };
}
/** Flat roof behind a parapet: inner faces, coping and roof of a ring given counterclockwise from above. */
function deck(out, detail, ring, roofY, y1, t = 0.4, open = () => false) {
  if (!detail) return cap(out, 'gravel', ring, y1, mix(roofing, stone, 0.3));
  const r = outwardRing(ring),
    n = r.length;
  const inner = r.map((p, i) => {
    const [a, b] = [r[(i + n - 1) % n], r[(i + 1) % n]],
      u = [p[0] - a[0], p[1] - a[1]],
      v = [b[0] - p[0], b[1] - p[1]],
      lu = Math.hypot(...u),
      lv = Math.hypot(...v);
    return [p[0] + t * (u[1] / lu + v[1] / lv), p[1] - t * (u[0] / lu + v[0] / lv)];
  });
  r.forEach((p, i) => {
    const k = (i + 1) % n;
    if (open(p, r[k])) return;
    quad4(
      out,
      'stone',
      [p[0], y1, p[1]],
      [r[k][0], y1, r[k][1]],
      [inner[k][0], y1, inner[k][1]],
      [inner[i][0], y1, inner[i][1]],
      stone,
    );
    quad4(
      out,
      'stone',
      [inner[k][0], roofY, inner[k][1]],
      [inner[i][0], roofY, inner[i][1]],
      [inner[i][0], y1, inner[i][1]],
      [inner[k][0], y1, inner[k][1]],
      stone,
    );
  });
  cap(out, 'gravel', inner, roofY, roofing);
}
const both = (list) => [...list.map((v) => -v), ...list];
const axes = (list, item) => list.map((c) => ({ c, ...item }));

// ---- Low wings --------------------------------------------------------------------------------
const LOW = 13.5;
const END = both([0.9, 2.72, 4.6]);
function lowWings(out, detail) {
  const low = { to: 11.7, from: 3.2 };
  const cellar = (c) =>
    detail ? c.map((v) => ({ c: v, w: 1.2, y: 0.55, h: 1.15, recess: 0.3 })) : [];
  const A = (dir, at, p, q, list, opt = {}) =>
    side(out, detail, dir, at, p, q, G, LOW, axes(list, low), {
      frieze: 1,
      extra: cellar(opt.dry ? [] : list),
      ...opt,
    });
  for (const s of [1, -1]) {
    const m = (list) => list.map((v) => v * s),
      span = (a, b) => (s > 0 ? [a, b] : [-b, -a]),
      away = s > 0 ? 'E' : 'W',
      toward = s > 0 ? 'W' : 'E';
    for (const [dir, k] of [
      ['S', 1],
      ['N', -1],
    ]) {
      const z = (a, b) => (k > 0 ? [a, b] : [-b, -a]);
      A(dir, 11.4 * k, ...span(k > 0 ? 7.8 : 7.65, 15.3), m([8.95, 10.8, 12.65, 14.45]));
      A(toward, 15.3 * s, ...z(11.4, 15.15), []);
      A(dir, 15.15 * k, ...span(15.3, 30.9), m([18.28, 20.21, 22.14, 24.07, 26, 27.93]));
      A(away, 30.9 * s, ...z(11.4, 15.15), [13.1 * k]);
      A(dir, 11.4 * k, ...span(30.9, 35), m([33]));
      A(away, 35 * s, ...z(7.1, 11.4), [9.15 * k]);
      A(dir, 7.1 * k, ...span(35, 38.35), m([36.7]));
    }
  }
  A('E', 38.35, -7.1, 7.1, END);
  westEnd(out, detail);
  // One roof round the higher parts, with the parapet along the outer walls.
  const half = [
    [38.35, 7.1],
    [35, 7.1],
    [35, 11.4],
    [30.9, 11.4],
    [30.9, 15.15],
    [15.3, 15.15],
    [15.3, 11.4],
    [7.7, 11.4],
  ];
  const ring = [
    ...half.slice().reverse(),
    ...half.map(([x, z]) => [x, -z]),
    ...half
      .slice()
      .reverse()
      .map(([x, z]) => [-x, -z]),
    ...half.map(([x, z]) => [-x, z]),
  ];
  const inside = (a, b) => Math.abs(a[0]) < 8 && Math.abs(b[0]) < 8;
  deck(out, detail, ring, 12.15, LOW, 0.4, inside);
  if (detail === 2)
    for (const s of [1, -1]) {
      for (const [x, z, y] of [
        [34, 0, 13.6],
        [22, 11, 13.2],
        [22.5, -11, 12.8],
      ])
        block(out, 'gravel', [x * s - 1.4, z - 1.3, x * s + 1.4, z + 1.3], 12.15, y, roofing);
    }
}
/** End towards Cambie Street, with a door in a deep opening above its own steps. */
function westEnd(out, detail) {
  const tall = { to: 11.7, from: 3.2 };
  const extra = detail
    ? [
        { c: -0.92, w: 1.2, y: 9.65, h: 2.05, bars: [0, 1] },
        { c: 0.98, w: 1.2, y: 9.65, h: 2.05, bars: [0, 1] },
        { c: 0, w: 2.8, y: 2.6, h: 5.8, recess: 0.9, pane: 'stone', tint: mix(stone, gold, 0.2) },
      ]
    : [];
  const { put } = side(
    out,
    detail,
    'W',
    -38.35,
    -7.1,
    7.1,
    G,
    LOW,
    axes([-5.1, -3.28, 3.4, 5.2], tall),
    { frieze: 1, extra },
  );
  const d = detail === 2 ? -0.86 : 0.1,
    u = 7.1;
  if (detail) {
    put('trim', u - 1, u + 1, 2.6, 4.9, d, frame);
    for (const c of [-0.6, 0.6]) put('glass', u + c - 0.45, u + c + 0.45, 6.3, 7.8, d, glass);
  }
  if (detail === 2) {
    for (const c of [-0.5, 0.5])
      put('glass', u + c - 0.32, u + c + 0.32, 3.5, 4.6, d + 0.05, glass);
    put('trim', u - 0.15, u + 0.15, 5, 6.6, -0.5, gold);
    for (const c of [-2.4, 2.4]) put('trim', u + c - 0.1, u + c + 0.1, 7.2, 7.6, 0.12, frame);
    steps(out, (a, b) => [a, b], -38.35, -42.6, -1.5, 1.5, 2.6, 0, 7);
    for (const z of [-2.1, 2.1])
      block(out, 'base', [-41.4, z - 0.55, -38.35, z + 0.55], G, 1.7, granite);
  }
}
/** Straight flight from `from` to `to`; `map` turns (run, across) into plan x and z. */
function steps(out, map, from, to, c0, c1, y0, y1, n) {
  const flip = (() => {
    const [a, b, c] = [map(from, c0), map(to, c0), map(from, c1)];
    return (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]) > 0;
  })();
  const face = (a, b, c, d, paint) =>
    flip ? quad4(out, 'base', d, c, b, a, paint) : quad4(out, 'base', a, b, c, d, paint);
  const at = (r, c, y) => {
    const [x, z] = map(r, c);
    return [x, y, z];
  };
  for (let i = 0; i < n; i++) {
    const [r0, r1] = [from + ((to - from) * i) / n, from + ((to - from) * (i + 1)) / n],
      y = y0 - ((y0 - y1) * i) / n,
      low = i === n - 1 ? G : y0 - ((y0 - y1) * (i + 1)) / n;
    face(at(r0, c0, y), at(r1, c0, y), at(r1, c1, y), at(r0, c1, y), granite);
    face(at(r1, c0, y), at(r1, c0, low), at(r1, c1, low), at(r1, c1, y), mix(granite, frame, 0.12));
    face(at(r0, c0, G), at(r1, c0, G), at(r1, c0, y), at(r0, c0, y), granite);
    face(at(r1, c1, G), at(r0, c1, G), at(r0, c1, y), at(r1, c1, y), granite);
  }
}

// ---- Entrances --------------------------------------------------------------------------------
const LETTERS = {
  A: [
    [0, 0, 0.5, 1],
    [0.5, 1, 1, 0],
    [0.22, 0.36, 0.78, 0.36],
  ],
  C: [
    [1, 1, 0, 1],
    [0, 1, 0, 0],
    [0, 0, 1, 0],
  ],
  E: [
    [0, 0, 0, 1],
    [0, 1, 1, 1],
    [0, 0.5, 0.85, 0.5],
    [0, 0, 1, 0],
  ],
  H: [
    [0, 0, 0, 1],
    [1, 0, 1, 1],
    [0, 0.5, 1, 0.5],
  ],
  I: [[0.5, 0, 0.5, 1]],
  L: [
    [0, 1, 0, 0],
    [0, 0, 1, 0],
  ],
  N: [
    [0, 0, 0, 1],
    [0, 1, 1, 0],
    [1, 0, 1, 1],
  ],
  O: [
    [0, 0, 0, 1],
    [0, 1, 1, 1],
    [1, 1, 1, 0],
    [1, 0, 0, 0],
  ],
  R: [
    [0, 0, 0, 1],
    [0, 1, 1, 1],
    [1, 1, 1, 0.5],
    [1, 0.5, 0, 0.5],
    [0.4, 0.5, 1, 0],
  ],
  T: [
    [0, 1, 1, 1],
    [0.5, 1, 0.5, 0],
  ],
  U: [
    [0, 1, 0, 0],
    [0, 0, 1, 0],
    [1, 0, 1, 1],
  ],
  V: [
    [0, 1, 0.5, 0],
    [0.5, 0, 1, 1],
  ],
  Y: [
    [0, 1, 0.5, 0.5],
    [1, 1, 0.5, 0.5],
    [0.5, 0.5, 0.5, 0],
  ],
};
/** Capitals cut into the frieze: `u` is the left end, `pitch` the room of one letter. */
function word(out, F, d, text, u, y, pitch, h, t, paint) {
  [...text].forEach((ch, i) => {
    if (ch === ' ') return;
    const w = pitch * 0.66;
    for (const [x0, y0, x1, y1] of LETTERS[ch]) {
      const [a, b] = [
          [u + i * pitch + x0 * w, y + y0 * h],
          [u + i * pitch + x1 * w, y + y1 * h],
        ],
        len = Math.hypot(b[0] - a[0], b[1] - a[1]),
        [ex, ey] = [((b[1] - a[1]) / len) * t, (-(b[0] - a[0]) / len) * t];
      quad4(
        out,
        'trim',
        F.P(a[0] + ex, a[1] + ey, d),
        F.P(b[0] + ex, b[1] + ey, d),
        F.P(b[0] - ex, b[1] - ey, d),
        F.P(a[0] - ex, a[1] - ey, d),
        paint,
      );
    }
  });
}
/** Deep opening with three window columns over the doors, drawn on the wall at its back. */
function portal(out, detail, put, u, floor, head, foot, d) {
  if (!detail) return put('trim', u - 2.9, u + 2.9, floor, head, 0.15, mix(spandrel, stone, 0.3));
  for (const c of [-1.45, 0, 1.45]) {
    put('glass', u + c - 0.46, u + c + 0.46, foot, head - 0.25, d, glass);
    for (const y of [head - 3.55, head - 6.8])
      if (y > foot) put('trim', u + c - 0.46, u + c + 0.46, y, y + 1.3, d + 0.05, spandrel);
    if (detail === 2)
      for (const y of [head - 1.3, head - 4.6, head - 7.8])
        if (y > foot) put('trim', u + c - 0.46, u + c + 0.46, y - 0.04, y + 0.04, d + 0.04, frame);
  }
  put('trim', u - 2.3, u + 2.3, floor, floor + 2.9, d, mix(frame, gold, 0.12));
  for (const c of [-1.5, 0, 1.5])
    put('trim', u + c - 0.6, u + c + 0.6, floor, floor + 2.4, d + 0.05, gold);
  if (detail === 2)
    for (const c of [-1.5, 0, 1.5])
      for (const k of [-0.29, 0.29])
        put(
          'glass',
          u + c + k - 0.22,
          u + c + k + 0.22,
          floor + 0.25,
          floor + 2.2,
          d + 0.09,
          glass,
        );
}
function southEntrance(out, detail) {
  const [x, z, top] = [7.8, 18, 14.2];
  const hole = detail
    ? [{ c: 0, w: 5.9, y: 2.3, h: 9.3, recess: 3, pane: 'stone', tint: mix(stone, carved, 0.3) }]
    : [];
  const { F, put } = side(
    out,
    detail,
    'S',
    z,
    -x,
    x,
    G,
    top,
    axes([-6.05, 6.05], { w: 1.1, to: 11.7, from: 3.1 }),
    { extra: hole, singles: true },
  );
  portal(out, detail, put, x, 2.3, 11.6, 6.2, detail === 2 ? -2.95 : 0.1);
  for (const [dir, s] of [
    ['E', 1],
    ['W', -1],
  ])
    side(
      out,
      detail,
      dir,
      x * s,
      11.4,
      z,
      G,
      top,
      axes([12.9, 14.55, 16.2], { w: 1.05, to: 11.7, from: 3.2 }),
      { frieze: 1 },
    );
  for (const [dir, s] of [
    ['E', 1],
    ['W', -1],
  ])
    side(out, detail, dir, x * s, 9.9, 11.4, 12.15, top);
  deck(out, detail, rect(-x, 9.75, x, z), 12.15, top);
  if (!detail) return;
  for (const s of [-1, 1])
    put(
      'stone',
      x + s * 5.85 - 1.75,
      x + s * 5.85 + 1.75,
      13.05,
      13.6,
      0.05,
      mix(stone, carved, 0.55),
    );
  put('stone', x - 3.8, x + 3.8, 12.95, 13.75, 0.05, mix(stone, carved, 0.35));
  if (detail < 2) return;
  word(out, F, 0.085, 'VANCOUVER CITY HALL', x - 3.55, 13.1, 0.378, 0.48, 0.03, rgb('74756f'));
  put('stone', x - 3.1, x + 3.1, 11.62, 11.85, 0.12, mix(stone, carved, 0.5));
  for (const s of [-1, 1]) put('trim', x + s * 3.6 - 0.12, x + s * 3.6 + 0.12, 6, 6.8, 0.1, frame);
  steps(out, (r, c) => [c, r], 18, 19.4, -3.2, 3.2, 2.3, 1.5, 4);
}
function northEntrance(out, detail) {
  const [x, z, low, top] = [7.65, -17.5, 14.15, 17.1];
  const cut = detail
    ? [
        {
          c: 0,
          w: 5.8,
          y: 1.7,
          h: low - 1.7,
          recess: 3,
          pane: 'stone',
          tint: mix(stone, carved, 0.3),
          join: 'top',
        },
      ]
    : [];
  const { put } = side(out, detail, 'N', z, -x, x, G, low, [], { extra: cut });
  const lintel = detail
    ? [
        {
          c: 0,
          w: 5.8,
          y: low,
          h: 0.45,
          recess: 3,
          pane: 'stone',
          tint: mix(stone, carved, 0.3),
          join: 'bottom',
        },
      ]
    : [];
  side(out, detail, 'N', z, -5.15, 5.15, low, top, [], { extra: lintel, frieze: 1 });
  portal(out, detail, put, x, 1.7, 14.6, 6.4, detail === 2 ? -2.95 : 0.1);
  for (const [dir, s] of [
    ['E', 1],
    ['W', -1],
  ]) {
    side(
      out,
      detail,
      dir,
      x * s,
      z,
      -11.4,
      G,
      low,
      axes([-12.75, -14.4, -16.05], { w: 1.05, to: 11.7, from: 3.2 }),
      { frieze: 1 },
    );
    side(out, detail, dir, 5.15 * s, z, -9.9, 12.15, top, [], { frieze: 1 });
    // Block beside the opening, a little in front and lower.
    const [p, q] = s > 0 ? [4, 7.45] : [-7.45, -4];
    side(
      out,
      detail,
      'N',
      -17.95,
      p,
      q,
      G,
      13.55,
      axes([5.8 * s], { w: 1.15, to: 11.7, from: 3.2 }),
      { singles: true, frieze: 1 },
    );
    for (const [e, at] of [
      ['E', q],
      ['W', p],
    ])
      side(out, detail, e, at, -17.95, z, G, 13.55);
    cap(out, 'stone', rect(p, -17.95, q, z), 13.55, stone);
    deck(out, detail, rect(...(s > 0 ? [5.15, z, x, -9.9] : [-x, z, -5.15, -9.9])), 12.15, low);
  }
  deck(out, detail, rect(-5.15, z, 5.15, -9.9), 15.25, top);
  if (detail < 2) return;
  for (const s of [-1, 1])
    put('trim', x + s * 3.45 - 0.14, x + s * 3.45 + 0.14, 5.6, 6.6, 0.1, frame);
  block(out, 'base', [-7, -19.4, 7, z - 0.45], G, 1.7, granite);
  steps(out, (r, c) => [c, r], -19.4, -23.2, -5.2, 5.2, 1.7, 0.2, 9);
}

// ---- Upper parts ------------------------------------------------------------------------------
function upperWings(out, detail) {
  const U = { to: 17.9, from: 13.4 },
    M = { w: 1.15, to: 24.2, from: 13.4 };
  for (const s of [1, -1]) {
    const m = (list) => list.map((v) => v * s),
      span = (a, b) => (s > 0 ? [a, b] : [-b, -a]),
      away = s > 0 ? 'E' : 'W';
    for (const [dir, k] of [
      ['S', 1],
      ['N', -1],
    ]) {
      shifted(
        out,
        detail,
        dir,
        7.25 * k,
        ...span(16.3, 30.4),
        12.15,
        19.85,
        axes(m([18.85, 20.65, 22.45, 24.25, 26.05, 27.85]), U),
        0.3,
      );
      shifted(
        out,
        detail,
        dir,
        6.9 * k,
        ...span(7.85, 16.3),
        12.15,
        26.2,
        axes(m([8.95, 10.8, 12.65, 14.45]), M),
        -0.25,
      );
      // Narrow return where the outer part is wider than the inner one.
      const [z0, z1] = k > 0 ? [6.9, 7.25] : [-7.25, -6.9];
      side(out, detail, s > 0 ? 'W' : 'E', 16.3 * s, z0, z1, 12.15, 19.85);
    }
    shifted(out, detail, away, 30.4 * s, -7.25, 7.25, 12.15, 19.85, axes(END, U), 0.3);
    shifted(
      out,
      detail,
      away,
      16.3 * s,
      -6.9,
      6.9,
      18.55,
      26.2,
      axes(END, { to: 24.2, from: 19.4 }),
      -0.25,
    );
    deck(
      out,
      detail,
      rect(...(s > 0 ? [16.3, -7.25, 30.4, 7.25] : [-30.4, -7.25, -16.3, 7.25])),
      18.55,
      19.85,
    );
    deck(
      out,
      detail,
      rect(...(s > 0 ? [7.85, -6.9, 16.3, 6.9] : [-16.3, -6.9, -7.85, 6.9])),
      24.95,
      26.2,
    );
    if (detail === 2)
      block(
        out,
        'gravel',
        s > 0 ? [10.5, -1.5, 13.5, 3] : [-14, -0.5, -11, 3.5],
        24.95,
        25.9,
        roofing,
      );
  }
}
/** Wall whose window heads lie `by` above the floor list of the tower. */
const shifted = (out, detail, dir, at, p, q, y0, y1, columns, by) =>
  side(out, detail, dir, at, p, q, y0, y1, columns, { frieze: 1, by });
const FACES = [
  ['S', 9.9, 5.9],
  ['N', -9.9, 5.9],
  ['E', 8, 7.95],
  ['W', -8, 7.95],
];
function tower(out, detail) {
  const small = { w: 1.05, to: 37.2 };
  // Corners, a little behind the four broad faces and lower.
  for (const s of [1, -1]) {
    const span = (a, b) => (s > 0 ? [a, b] : [-b, -a]);
    for (const [dir, z, foot] of [
      ['S', 9.75, 14.5],
      ['N', -9.75, 14.5],
    ])
      side(
        out,
        detail,
        dir,
        z,
        ...span(5.9, 7.85),
        12.15,
        40.8,
        axes([6.62 * s], { ...small, from: foot }),
        { singles: true, frieze: 1 },
      );
    for (const [dir, x] of [
      ['E', 7.85],
      ['W', -7.85],
    ]) {
      side(
        out,
        detail,
        dir,
        x,
        ...span(7.95, 9.75),
        12.15,
        40.8,
        axes([8.72 * s], { ...small, w: 1, from: 14.5 }),
        { singles: true, frieze: 1 },
      );
      side(out, detail, dir, x, ...span(6.9, 7.95), 12.15, 26.2);
    }
    for (const t of [1, -1])
      cap(
        out,
        'stone',
        rect(
          Math.min(5.9 * t, 7.85 * t),
          Math.min(7.95 * s, 9.75 * s),
          Math.max(5.9 * t, 7.85 * t),
          Math.max(7.95 * s, 9.75 * s),
        ),
        40.8,
        stone,
      );
  }
  const lines = both([0.98, 2.78]).map((c) => ({ c, to: 37.2 }));
  const wide = [
    ...both([0.92, 2.75]).map((c) => ({ c, to: 37.2 })),
    ...both([5.3]).map((c) => ({ c, w: 1.1, to: 37.2 })),
  ];
  for (const [dir, at, half] of FACES) {
    const long = dir === 'S' || dir === 'N',
      foot = dir === 'S' ? 14.4 : dir === 'N' ? 17.3 : 26.4;
    const { F, put } = side(
      out,
      detail,
      dir,
      at,
      -half,
      half,
      long ? 12.15 : 24.95,
      42.8,
      (long ? lines : wide).map((c) => ({ ...c, from: foot })),
      { frieze: 1 },
    );
    clock(out, detail, F, put, half);
    // Returns of the broad face against the corners, and above them.
    for (const [e, c] of long
      ? [
          ['E', half],
          ['W', -half],
        ]
      : [
          ['S', half],
          ['N', -half],
        ]) {
      const [a, b] = at > 0 ? [at - 0.15, at] : [at, at + 0.15];
      side(out, detail, e, c, a, b, 12.15, 40.8);
      const [g, h] = at > 0 ? [long ? 7.95 : 5.9, at] : [at, long ? -7.95 : -5.9];
      side(out, detail, e, c, g, h, 40.8, 42.8);
    }
  }
  const arms = [
    [-5.9, 9.9],
    [5.9, 9.9],
    [5.9, 7.95],
    [8, 7.95],
    [8, -7.95],
    [5.9, -7.95],
    [5.9, -9.9],
    [-5.9, -9.9],
    [-5.9, -7.95],
    [-8, -7.95],
    [-8, 7.95],
    [-5.9, 7.95],
  ];
  deck(out, detail, arms, 42.2, 42.8, 0.35);
  for (const [dir, at, half] of [
    ['S', 7.5, 5.6],
    ['N', -7.5, 5.6],
    ['E', 5.6, 7.5],
    ['W', -5.6, 7.5],
  ])
    side(out, detail, dir, at, -half, half, 42.2, 44.9);
  deck(out, detail, rect(-5.6, -7.5, 5.6, 7.5), 43.6, 44.9, 0.35);
  block(out, 'gravel', [-2.2, -0.2, 3.7, 6.3], 43.6, 46.6, mix(stone, roofing, 0.4));
  lathe(
    out,
    'trim',
    [0, -0.75],
    [
      [43.6, 0.12, 0.12],
      [59.2, 0.06, 0.06],
    ],
    detail === 2 ? 7 : 3,
    rgb('e3e3df'),
  );
  if (!detail) return;
  if (detail === 2)
    lathe(
      out,
      'trim',
      [0, -0.75],
      [
        [59.2, 0.05, 0.05],
        [59.36, 0.2, 0.2],
        [59.52, 0.04, 0.04],
      ],
      7,
      frame,
    );
  quad4(
    out,
    'trim',
    [0.08, 55.6, -0.75],
    [3.3, 55.3, -0.5],
    [3.3, 57.3, -0.5],
    [0.08, 57.6, -0.75],
    flag,
  );
  quad4(
    out,
    'trim',
    [3.3, 55.3, -0.5],
    [0.08, 55.6, -0.75],
    [0.08, 57.6, -0.75],
    [3.3, 57.3, -0.5],
    flag,
  );
  if (detail < 2) return;
  for (const f of [1, -1]) {
    const P = (x, y) => [x, y - (x - 0.08) * 0.093, -0.75 + (x - 0.08) * 0.0776 + 0.035 * f];
    const q = [P(0.95, 55.62), P(2.45, 55.62), P(2.45, 57.58), P(0.95, 57.58)];
    quad4(out, 'trim', ...(f > 0 ? q : q.reverse()), rgb('ecebe6'));
    const d = (x, y) => {
      const p = P(x, y);
      return [p[0], p[1], p[2] + 0.035 * f];
    };
    const leaf = [d(1.7, 56), d(2.2, 56.6), d(1.7, 57.3), d(1.2, 56.6)];
    quad4(out, 'trim', ...(f > 0 ? leaf : leaf.reverse()), flag);
  }
}
/** Clock of twelve bars and two hands, laid on the stone. */
function clock(out, detail, F, put, u) {
  const y = 39.7;
  const bar = (t, r0, r1, w0, w1, d, paint) => {
    const [s, c] = [Math.sin(t), Math.cos(t)];
    const P = (r, w) => F.P(u + r * s + w * c, y + r * c - w * s, d);
    quad4(out, 'trim', P(r0, w0), P(r1, w1), P(r1, -w1), P(r0, -w0), paint);
  };
  if (!detail)
    return put('stone', u - 1.6, u + 1.6, y - 1.6, y + 1.6, 0.12, mix(stone, numeral, 0.25));
  for (let i = 0; i < 12; i++) bar((i * Math.PI) / 6, 1.42, 2.02, 0.13, 0.13, 0.1, numeral);
  if (detail === 2)
    for (let i = 0; i < 8; i++) {
      const [a, b] = [i, i + 1].map((k) => ((k + 0.5) * Math.PI) / 4);
      const P = (t, r) => F.P(u + r * Math.sin(t), y + r * Math.cos(t), 0.05);
      quad4(out, 'stone', P(a, 1.16), P(a, 1.1), P(b, 1.1), P(b, 1.16), carved);
    }
  bar(5.25, -0.3, 1.0, 0.1, 0.05, 0.14, frame);
  bar(0.96, -0.35, 1.45, 0.08, 0.03, 0.18, frame);
}

function build(out, detail) {
  lowWings(out, detail);
  southEntrance(out, detail);
  northEntrance(out, detail);
  upperWings(out, detail);
  tower(out, detail);
}
export function buildSkyline(out) {
  build(out, 0);
}
export function buildDistrict(out) {
  build(out, 1);
}
export function buildMaster(out) {
  build(out, 2);
}
