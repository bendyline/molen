import {
  beam,
  sphere,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  fbox,
  lathe,
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';

export const surfaces = {
  granite: { slot: 'foundation', graph: 'stone_granite', roughness: 0.9 },
  marble: { slot: 'wall', graph: 'stone_marble', roughness: 0.72 },
  trim: { slot: 'trim', graph: 'stone_marble', roughness: 0.7 },
  gold: { slot: 'trim', graph: 'metal_painted', roughness: 0.34 },
  tile: { slot: 'roof', graph: 'membrane', roughness: 0.9 },
  lead: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.62 },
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
/** Flat panel in a facade's own (u, y) plane with holes, `d` meters in front of the wall line. */
function panel(out, slot, F, ring, holes, paint, d = 0) {
  const points = [ring, ...holes].flat();
  const starts = [];
  let count = ring.length;
  for (const hole of holes) {
    starts.push(count);
    count += hole.length;
  }
  const ids = earcut(points.flat(), starts);
  for (let i = 0; i < ids.length; i += 3) {
    const [a, b, c] = [points[ids[i]], points[ids[i + 1]], points[ids[i + 2]]];
    const ccw = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]) > 0;
    const p = (q) => F.P(q[0], q[1], d);
    if (ccw) tri(out, slot, p(a), p(b), p(c), paint);
    else tri(out, slot, p(a), p(c), p(b), paint);
  }
}

/** Outline of an opening from its sill up; `head` 'round' puts a half circle over it. */
function openingRing({ u, w, y, h, head, n = 10 }) {
  const [a, b] = [u - w / 2, u + w / 2];
  if (!head)
    return [
      [a, y],
      [b, y],
      [b, y + h],
      [a, y + h],
    ];
  const rise = head === 'round' ? w / 2 : head;
  return [
    [a, y],
    [b, y],
    ...Array.from({ length: n + 1 }, (_, i) => {
      const t = (Math.PI * i) / n;
      return [u + (w / 2) * Math.cos(t), y + h - rise + rise * Math.sin(t)];
    }),
  ];
}

/** A wall with arched and square openings: cut and recessed near, laid on the wall farther off. */
function archWall(out, detail, slot, a, b, y0, y1, paint, openings, options = {}) {
  const F = wallFace(a, b);
  const { recess = 0.45, tint = glass, bar = frame } = options;
  const outline = [
    [0, y0],
    [F.length, y0],
    [F.length, y1],
    [0, y1],
  ];
  const rings = openings.map((o) => openingRing({ n: detail === 2 ? 12 : 5, ...o }));
  panel(out, slot, F, outline, detail === 2 ? rings : [], paint);
  openings.forEach((o, k) => {
    const ring = rings[k],
      back = o.recess ?? recess;
    if (detail < 2) {
      if (detail === 1 || o.far)
        panel(out, 'glass', F, ring, [], o.tint ?? tint, detail ? 0.06 : 0.14);
      return;
    }
    panel(out, 'glass', F, ring, [], o.tint ?? tint, -back);
    ring.forEach((p, i) => {
      const q = ring[(i + 1) % ring.length];
      quad4(
        out,
        slot,
        F.P(p[0], p[1], 0),
        F.P(q[0], q[1], 0),
        F.P(q[0], q[1], -back),
        F.P(p[0], p[1], -back),
        paint,
      );
    });
    const [nx, ny] = o.bars ?? [0, 0],
      t = o.bar ?? 0.05,
      rise = !o.head ? 0 : o.head === 'round' ? o.w / 2 : o.head;
    const strip = (u0, u1, v0, v1, d) =>
      quad4(
        out,
        'trim',
        F.P(u0, v0, d),
        F.P(u1, v0, d),
        F.P(u1, v1, d),
        F.P(u0, v1, d),
        o.barTint ?? bar,
      );
    for (let i = 1; i <= nx; i++) {
      const du = -o.w / 2 + (o.w * i) / (nx + 1);
      const top = o.y + o.h - rise + rise * Math.sqrt(Math.max(0, 1 - ((2 * du) / o.w) ** 2));
      strip(o.u + du - t, o.u + du + t, o.y, top, -back + 0.06);
    }
    for (let i = 1; i <= ny; i++) {
      const v = o.y + ((o.h - rise) * i) / (ny + (rise ? 0 : 1));
      strip(o.u - o.w / 2, o.u + o.w / 2, v - t, v + t, -back + 0.09);
    }
  });
  return F;
}

/** Raised band around an arched opening, from its springing or sill up. */
function archivolt(out, slot, F, { u, w, y, h, head }, width, d, paint, n = 12, back = 0) {
  const rise = head === 'round' ? w / 2 : head;
  const inner = openingRing({ u, w, y, h, head, n }).slice(1);
  const outer = openingRing({ u, w: w + 2 * width, y, h: h + width, head: rise + width, n }).slice(
    1,
  );
  inner.push([u - w / 2, y]);
  outer.push([u - w / 2 - width, y]);
  for (let i = 0; i + 1 < inner.length; i++) {
    const [p, q, r, s] = [inner[i], outer[i], outer[i + 1], inner[i + 1]];
    if (Math.abs(q[0] - r[0]) + Math.abs(q[1] - r[1]) < 1e-6) continue;
    quad4(
      out,
      slot,
      F.P(p[0], p[1], d),
      F.P(q[0], q[1], d),
      F.P(r[0], r[1], d),
      F.P(s[0], s[1], d),
      paint,
    );
    quad4(
      out,
      slot,
      F.P(q[0], q[1], d),
      F.P(q[0], q[1], back),
      F.P(r[0], r[1], back),
      F.P(r[0], r[1], d),
      paint,
    );
  }
}

/** Rectangular block grown by `by` on every side, for cornices and string courses. */
const course = (out, slot, [x0, z0, x1, z1], by, y0, y1, paint) =>
  block(out, slot, [x0 - by, z0 - by, x1 + by, z1 + by], y0, y1, paint, { bottom: true });
/** Parapet around a flat roof: outer wall, coping and inner wall. */
function parapet(out, slot, [x0, z0, x1, z1], y0, y1, t, paint) {
  const outer = rect(x0, z0, x1, z1),
    inner = rect(x0 + t, z0 + t, x1 - t, z1 - t);
  outer.forEach((a, i) => {
    const b = outer[(i + 1) % 4],
      c = inner[i],
      d = inner[(i + 1) % 4];
    quad4(out, slot, [a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]], paint);
    quad4(out, slot, [a[0], y1, a[1]], [b[0], y1, b[1]], [d[0], y1, d[1]], [c[0], y1, c[1]], paint);
    quad4(out, slot, [d[0], y0, d[1]], [c[0], y0, c[1]], [c[0], y1, c[1]], [d[0], y1, d[1]], paint);
  });
}

// Meters from the axis of the dome: +z is the south front, +x east. Level 0 is the terrace.
const marble = rgb('e0dcd3'),
  marbleLow = rgb('d6d1c7'),
  field = rgb('b9b4a9'),
  granite = rgb('a9a59c'),
  domeStone = rgb('d9d5cc'),
  tile = rgb('a5705f'),
  lead = rgb('5f646b'),
  copper = rgb('4d7a66'),
  gold = rgb('d79a22'),
  glass = rgb('3b4a55'),
  frame = rgb('2c3236'),
  wood = rgb('5b3b27'),
  shade = rgb('6d5f50');
const G = -4;
const [BASE, FIRST, UPPER, EAVES, ROOF] = [3.7, 8.7, 9.5, 18, 19.5];

const mirror = (list) => list.map(([x, z]) => [-x, z]);
const EAST = [
  [8.96, 22],
  [8.96, 22.9],
  [16.1, 22.9],
  [16.1, 18],
  [39.5, 18],
  [39.5, 20.1],
  [56.5, 20.1],
  [56.5, 18],
  [62.7, 18],
  [62.7, 11.7],
  [65.6, 11.7],
  [65.6, -11.7],
  [62.7, -11.7],
  [62.7, -18],
  [56.5, -18],
  [56.5, -20.1],
  [39.5, -20.1],
  [39.5, -18],
  [22, -18],
  [22, -19.8],
  [16, -19.8],
  [16, -39],
  [16.6, -39],
  [16.6, -45.8],
  [11.5, -45.8],
  [11.5, -46.4],
];
const PLAN = [...EAST, ...mirror(EAST).reverse()];

/** Points of a path of straight walls (counterclockwise from above, east first) moved outward. */
function grow(path, by, closed) {
  const n = path.length;
  const normal = (i) => {
    const [a, b] = [path[(i + n) % n], path[(i + 1 + n) % n]],
      len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    return [-(b[1] - a[1]) / len, (b[0] - a[0]) / len];
  };
  return path.map((p, i) => {
    const before = closed || i > 0 ? normal(i - 1) : [0, 0],
      after = closed || i < n - 1 ? normal(i) : [0, 0];
    const same = Math.abs(before[0] - after[0]) + Math.abs(before[1] - after[1]) < 1e-6;
    return [0, 1].map((k) => p[k] + by * (same ? after[k] : before[k] + after[k]));
  });
}
/** Course running along the walls: front, top and bottom, closed at the ends. */
function belt(
  out,
  slot,
  path,
  by,
  y0,
  y1,
  paint,
  { closed = false, top = true, bottom = true, from = 0 } = {},
) {
  const outer = grow(path, by, closed),
    inner = from ? grow(path, from, closed) : path,
    n = path.length;
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const k = (i + 1) % n,
      [a, b, c, d] = [outer[i], outer[k], inner[k], inner[i]];
    quad4(out, slot, [a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]], paint);
    if (top)
      quad4(
        out,
        slot,
        [a[0], y1, a[1]],
        [b[0], y1, b[1]],
        [c[0], y1, c[1]],
        [d[0], y1, d[1]],
        paint,
      );
    if (bottom)
      quad4(
        out,
        slot,
        [d[0], y0, d[1]],
        [c[0], y0, c[1]],
        [b[0], y0, b[1]],
        [a[0], y0, a[1]],
        paint,
      );
  }
  if (closed) return;
  const [a, b, c, d] = [inner[0], outer[0], outer[n - 1], inner[n - 1]];
  quad4(out, slot, [a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]], paint);
  quad4(out, slot, [c[0], y0, c[1]], [d[0], y0, d[1]], [d[0], y1, d[1]], [c[0], y1, c[1]], paint);
}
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
function plate(out, slot, side, at, p, q, y0, y1, paint) {
  const [a, b] = line(side, at, p, q);
  quad4(out, slot, [a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]], paint);
}

const ROWS = {
  arch: { w: 1.6, y: 4.55, h: 3.3, head: 'round', bars: [0, 1] },
  main: { w: 1.55, y: 10.3, h: 3.2, bars: [0, 1] },
  top: { w: 1.45, y: 15.5, h: 1.9 },
};
/**
 * One length of wall between the granite base and the entablature. `bays` are window axes along
 * the wall, `piers` pilaster axes; both in plan coordinates.
 */
function run(
  out,
  detail,
  side,
  at,
  p,
  q,
  {
    bays: axes = [],
    piers = [],
    rows = ['arch', 'main', 'top'],
    y0 = BASE,
    y1 = EAVES,
    extra = [],
    hood = true,
    base = true,
  } = {},
) {
  const [a, b] = line(side, at, p, q);
  const flip = side === 'N' || side === 'E',
    U = (c) => (flip ? q - c : c - p),
    s = side === 'S' || side === 'E' ? 1 : -1;
  const openings = [
    ...axes.flatMap((c) => rows.map((r) => ({ ...ROWS[r], u: U(c), n: detail === 2 ? 5 : 3 }))),
    ...extra.map((o) => ({ n: detail === 2 ? 6 : 4, ...o, u: U(o.c) })),
  ];
  const F = archWall(
    out,
    detail,
    'marble',
    a,
    b,
    y0,
    detail < 2 && y1 === EAVES ? 21.1 : y1,
    marble,
    openings,
    { recess: 0.42 },
  );
  if (base)
    for (const c of axes)
      plate(out, 'glass', side, at + 0.21 * s, c - 0.75, c + 0.75, 1.45, 2.6, glass);
  if (detail === 2 && hood && rows.includes('main'))
    for (const c of axes) {
      const [u0, u1] = [U(c) - 1.3, U(c) + 1.3];
      const P = (u, y, d) => F.P(u, y, d);
      quad4(
        out,
        'trim',
        P(u0, 14.1, 0.42),
        P(u1, 14.1, 0.42),
        P(u1, 14.5, 0.42),
        P(u0, 14.5, 0.42),
        marble,
      );
      quad4(
        out,
        'trim',
        P(u0, 14.5, 0.42),
        P(u1, 14.5, 0.42),
        P(u1, 14.6, 0),
        P(u0, 14.6, 0),
        marble,
      );
    }
  for (const c of piers) pier(out, detail, F, U(c));
  return F;
}
function pier(out, detail, F, u, w = 0.5) {
  const strip = (half, y0, y1, d, paint) => {
    const [l, r] = [u - half, u + half];
    quad4(out, 'trim', F.P(l, y0, d), F.P(r, y0, d), F.P(r, y1, d), F.P(l, y1, d), paint);
    if (detail < 2) return;
    quad4(out, 'trim', F.P(l, y0, 0), F.P(l, y0, d), F.P(l, y1, d), F.P(l, y1, 0), paint);
    quad4(out, 'trim', F.P(r, y0, d), F.P(r, y0, 0), F.P(r, y1, 0), F.P(r, y1, d), paint);
  };
  strip(w, UPPER, EAVES, 0.28, marble);
  if (detail === 2) strip(w + 0.13, 17, EAVES, 0.44, field);
}
/** Corinthian column reduced to shaft and flaring capital. */
function column(out, detail, x, z, r, y0, y1, sides = 9) {
  const n = detail === 2 ? sides : 4,
    c = detail === 2 ? (y1 - y0) * 0.12 : 0;
  lathe(
    out,
    'trim',
    [x, z],
    detail === 2
      ? [
          [y0, r, r],
          [y1 - c, r * 0.86, r * 0.86],
          [y1, r * 1.2, r * 1.2],
        ]
      : [
          [y0, r, r],
          [y1, r, r],
        ],
    n,
    marble,
    { capTop: false },
  );
}

// ---- Wings ------------------------------------------------------------------------------------
function wings(out, detail) {
  for (const s of [1, -1]) {
    const m = (list) => list.map((v) => v * s);
    const span = (a, b) => (s > 0 ? [a, b] : [-b, -a]);
    const long = [18.25, 22.85, 27.5, 32.15, 36.8],
      piers = [20.55, 25.2, 29.85, 34.5, 38.6];
    run(out, detail, 'S', 18, ...span(16.1, 39.5), { bays: m(long), piers: m(piers) });
    run(out, detail, 'N', -18, ...span(22, 39.5), {
      bays: m([25.2, 30.7, 36.2]),
      piers: m([22.8, 28, 33.4, 38.6]),
    });
    run(out, detail, 'N', -19.8, ...span(16, 22), { bays: m([19]), piers: m([21.4]) });
    run(out, detail, s > 0 ? 'E' : 'W', 22 * s, -19.8, -18);
    for (const [side, z] of [
      ['S', 20.1],
      ['N', -20.1],
    ]) {
      run(out, detail, side, z, ...span(39.5, 56.5), {
        bays: m([42.8, 47.8, 52.8]),
        piers: m([40.2, 41.3, 54.3, 55.6]),
      });
      for (const x of [44.55, 45.75, 49.85, 51.05])
        if (detail === 2) column(out, detail, x * s, z + Math.sign(z) * 0.1, 0.42, UPPER, EAVES, 6);
        else
          plate(
            out,
            'trim',
            side,
            z + Math.sign(z) * 0.3,
            x * s - 0.4,
            x * s + 0.4,
            UPPER,
            EAVES,
            marble,
          );
      run(out, detail, side, z - Math.sign(z) * 2.1, ...span(56.5, 62.7), {
        bays: [58.75 * s],
        piers: m([57.3, 60.8, 62.1]),
      });
      for (const x of [39.5, 56.5])
        run(
          out,
          detail,
          x === 39.5 ? (s > 0 ? 'W' : 'E') : s > 0 ? 'E' : 'W',
          x * s,
          Math.min(z, z - Math.sign(z) * 2.1),
          Math.max(z, z - Math.sign(z) * 2.1),
        );
    }
    endFront(out, detail, s);
  }
}
/** Short front of a wing: a colonnade set into the upper floors above five arches and steps. */
function endFront(out, detail, s) {
  const side = s > 0 ? 'E' : 'W',
    at = 65.6 * s;
  for (const z of [1, -1]) {
    run(out, detail, side, 62.7 * s, Math.min(11.7 * z, 18 * z), Math.max(11.7 * z, 18 * z), {
      bays: [14.3 * z],
      piers: [16.35 * z, 17.45 * z],
    });
    run(out, detail, z > 0 ? 'S' : 'N', 11.7 * z, Math.min(62.7 * s, at), Math.max(62.7 * s, at));
    run(out, detail, side, at, Math.min(5 * z, 11.7 * z), Math.max(5 * z, 11.7 * z), {
      y1: UPPER,
      base: false,
      extra: [
        { c: 5.75 * z, w: 1.25, y: 4.55, h: 2.9, head: 'round' },
        { c: 9.4 * z, w: 1.05, y: 4.55, h: 2.7, head: 'round' },
      ],
    });
    const F = run(out, detail, side, at, Math.min(7.2 * z, 11.7 * z), Math.max(7.2 * z, 11.7 * z), {
      y0: UPPER,
      base: false,
      extra: [{ c: 9.45 * z, w: 1.3, y: 10.8, h: 2.8, bars: [0, 1] }],
      piers: [7.8 * z, 11.1 * z],
    });
    if (detail === 2) {
      disc(out, F, 2.25, 16.55, 0.62, 0.05, glass);
      tri(out, 'trim', F.P(1.1, 14, 0.3), F.P(3.4, 14, 0.3), F.P(2.25, 14.9, 0.3), marble);
    }
  }
  run(out, detail, side, at, -5, 5, {
    y0: 2.85,
    y1: UPPER,
    base: false,
    extra: [-2.8, 0, 2.8].map((c) => ({
      c,
      w: 1.85,
      y: 2.87,
      h: 4.95,
      head: 'round',
      tint: wood,
      recess: 0.9,
    })),
  });
  // The recess with its four free columns.
  const back = 63.8 * s;
  run(out, detail, side, back, -7.2, 7.2, {
    y0: UPPER,
    bays: [-6, -3, 0, 3, 6].map((z) => z * 0.96),
    rows: ['main', 'top'],
    hood: false,
    base: false,
  });
  for (const z of [7.2, -7.2])
    plate(
      out,
      'marble',
      z > 0 ? 'N' : 'S',
      z,
      Math.min(back, at),
      Math.max(back, at),
      UPPER,
      EAVES,
      marbleLow,
    );
  const floor = rect(Math.min(back, at), -7.2, Math.max(back, at), 7.2);
  cap(out, 'marble', floor, UPPER, marbleLow);
  cap(out, 'marble', floor, EAVES, field, { down: true });
  if (detail < 2) plate(out, 'marble', side, at, -7.2, 7.2, EAVES, 21.1, marble);
  for (const z of [-4.4, -1.5, 1.5, 4.4]) column(out, detail, 65.1 * s, z, 0.45, UPPER, EAVES, 8);
}
function disc(out, F, u, y, r, d, paint, n = 10) {
  const p = Array.from({ length: n }, (_, i) =>
    F.P(u + r * Math.cos((2 * Math.PI * i) / n), y + r * Math.sin((2 * Math.PI * i) / n), d),
  );
  for (let i = 1; i + 1 < n; i++) tri(out, 'glass', p[0], p[i], p[i + 1], paint);
}
function northWing(out, detail) {
  for (const s of [1, -1]) {
    const side = s > 0 ? 'E' : 'W';
    run(out, detail, side, 16 * s, -39, -19.8, {
      bays: [-23, -28, -33, -37],
      piers: [-20.6, -25.5, -30.5, -35],
    });
    run(out, detail, side, 16.6 * s, -45.8, -39, { bays: [-42.4], piers: [-39.8, -45] });
    run(out, detail, 'S', -39, Math.min(16 * s, 16.6 * s), Math.max(16 * s, 16.6 * s));
    run(out, detail, 'N', -45.8, Math.min(11.5 * s, 16.6 * s), Math.max(11.5 * s, 16.6 * s), {
      bays: [14 * s],
      piers: [12.2 * s, 15.9 * s],
    });
    run(out, detail, side, 11.5 * s, -46.4, -45.8);
  }
  run(out, detail, 'N', -46.4, -11.5, 11.5, {
    y0: 2.6,
    base: false,
    rows: ['main', 'top'],
    bays: [-8.8, -4.4, 0, 4.4, 8.8],
    piers: [-10.9, -6.6, -2.2, 2.2, 6.6, 10.9],
    extra: [
      ...[-4.4, 0, 4.4].map((c) => ({
        c,
        w: 1.9,
        y: 2.62,
        h: 5,
        head: 'round',
        tint: wood,
        recess: 0.8,
      })),
      ...[-8.8, 8.8].map((c) => ({ c, w: 1.6, y: 4.55, h: 3.3, head: 'round' })),
    ],
  });
}
/** South front below the dome: three doors, three open arches and paired columns. */
function southFront(out, detail) {
  for (const s of [1, -1]) {
    const F = run(
      out,
      detail,
      'S',
      22.9,
      Math.min(8.96 * s, 16.1 * s),
      Math.max(8.96 * s, 16.1 * s),
      {
        extra: [
          { c: 12.55 * s, w: 1.25, y: 4.5, h: 3.05, head: 'round', bars: [0, 1] },
          { c: 12.55 * s, w: 1.35, y: 10.3, h: 3.1, bars: [0, 1] },
        ],
        piers: [9.6 * s, 15.4 * s],
      },
    );
    if (detail === 2) {
      disc(out, F, 3.57, 16.5, 0.66, 0.05, glass);
      tri(out, 'trim', F.P(2.2, 13.9, 0.3), F.P(4.94, 13.9, 0.3), F.P(3.57, 14.8, 0.3), marble);
      panel(
        out,
        'trim',
        F,
        [
          [2, 13.6],
          [5.1, 13.6],
          [5.1, 13.9],
          [2, 13.9],
        ],
        [],
        marble,
        0.3,
      );
    }
    run(out, detail, s > 0 ? 'E' : 'W', 16.1 * s, 18, 22.9, { piers: [22.2, 18.8] });
    run(out, detail, s > 0 ? 'W' : 'E', 8.96 * s, 22, 22.9);
  }
  const arches = [-6, 0, 6].flatMap((c) => [
    { c, w: 3, y: 10.35, h: 6.4, head: 'round', tint: shade, recess: 1.9, far: true },
    { c, w: 2.05, y: 2.67, h: 5.05, head: 'round', tint: wood, recess: 1.1 },
  ]);
  const F = run(out, detail, 'S', 22, -8.96, 8.96, { y0: 2.65, base: false, extra: arches });
  if (detail === 2)
    for (const c of [2.96, 8.96, 14.96]) {
      archivolt(
        out,
        'trim',
        F,
        { u: c, w: 3, y: 10.35, h: 6.4, head: 'round' },
        0.35,
        0.12,
        marbleLow,
        6,
      );
      archivolt(
        out,
        'trim',
        F,
        { u: c, w: 2.05, y: 2.67, h: 5.05, head: 'round' },
        0.55,
        0.1,
        marbleLow,
        6,
      );
    }
  for (const x of [2.4, 3.65, 8.4])
    for (const s of [1, -1]) column(out, detail, x * s, 22.1, 0.42, UPPER, EAVES, 9);
}

/** Granite base, string courses, entablature, balustrade and roof all round the plan. */
function courses(out, detail) {
  // The base leaves out the doors on the south front and on the two ends.
  const cut = (from, to) => PLAN.slice(from, to);
  const E = [
      [65.6, 5],
      [65.6, 11.7],
    ],
    n = PLAN.length;
  const paths = [
    [...cut(0, 10), ...E.slice().reverse()],
    [[65.6, -5], ...cut(11, 25), [11.5, -46.4]],
  ];
  const half = (path) => mirror(path).reverse();
  for (const path of [
    paths[0],
    paths[1].slice(0, -1),
    half(paths[0]),
    half(paths[1].slice(0, -1)),
  ]) {
    const clean = path.filter(
      (p, i) => !i || Math.hypot(p[0] - path[i - 1][0], p[1] - path[i - 1][1]) > 1e-6,
    );
    belt(out, 'granite', clean, 0.15, G, BASE, granite, { bottom: false });
  }
  for (const [side, at, w, y] of [
    ['S', 22, 8.96, 2.65],
    ['E', 65.6, 5, 2.85],
    ['W', -65.6, 5, 2.85],
    ['N', -46.4, 11.5, 2.6],
  ])
    plate(out, 'granite', side, at, -w, w, G, y, granite);
  const fine = detail === 2;
  belt(out, 'trim', PLAN, 0.26, FIRST, UPPER, marbleLow, {
    closed: true,
    top: fine,
    bottom: false,
  });
  if (fine) belt(out, 'trim', PLAN, 0.6, EAVES, 18.85, marble, { closed: true, top: false });
  belt(out, 'trim', PLAN, 1, fine ? 18.85 : 18.6, ROOF, marbleLow, { closed: true, bottom: fine });
  cap(out, 'tile', PLAN, fine ? 20.05 : 21.1, tile);
  // Balustrade from the south pavilions round the wings; `field` strips stand for its openings.
  const rail = PLAN.slice(2, n - 2);
  if (fine) belt(out, 'marble', rail, 0, ROOF, 21.1, marble, { bottom: false, from: -0.5 });
  const inner = grow(rail, -0.5, false);
  for (let i = 0; fine && i + 1 < rail.length; i++) {
    const [a, b] = [inner[i], inner[i + 1]];
    quad4(
      out,
      'marble',
      [b[0], 20.05, b[1]],
      [a[0], 20.05, a[1]],
      [a[0], 21.1, a[1]],
      [b[0], 21.1, b[1]],
      marbleLow,
    );
  }
  const strips = (side, at, list) => {
    const s = side === 'S' || side === 'E' ? 1 : -1;
    for (const [p, q] of list) plate(out, 'marble', side, at + 0.06 * s, p, q, 19.95, 20.75, field);
  };
  for (const s of [1, -1]) {
    const m = (list) => list.map(([p, q]) => (s > 0 ? [p, q] : [-q, -p]));
    strips(
      'S',
      18,
      m([
        [17.2, 20.8],
        [21.8, 25.4],
        [26.4, 30],
        [31, 34.6],
        [35.6, 38.6],
      ]),
    );
    strips(
      'N',
      -18,
      m([
        [23.5, 27.5],
        [28.5, 32.5],
        [33.5, 38],
      ]),
    );
    for (const [side, z] of [
      ['S', 20.1],
      ['N', -20.1],
    ])
      strips(
        side,
        z,
        m([
          [41.8, 45],
          [46.2, 49.4],
          [50.6, 53.8],
        ]),
      );
    strips(s > 0 ? 'E' : 'W', 16 * s, [
      [-25.5, -21.5],
      [-31, -27],
      [-37, -33],
    ]);
    strips(s > 0 ? 'E' : 'W', 62.7 * s, [
      [12.8, 16.6],
      [-16.6, -12.8],
    ]);
    // Solid blocks on the end fronts.
    for (const [z0, z1] of [
      [-11.7, -7.8],
      [-4.8, 4.8],
      [7.8, 11.7],
    ])
      block(
        out,
        'marble',
        [Math.min(65.6 * s, 64.6 * s), z0, Math.max(65.6 * s, 64.6 * s), z1],
        21.1,
        21.65,
        marble,
      );
  }
}

// ---- Middle block and dome ----------------------------------------------------------------------
const deg = Math.PI / 180;
const polar = (r, a) => [r * Math.sin(a * deg), r * Math.cos(a * deg)];
function middle(out, detail) {
  // Attic over the south front and square block that carries the dome.
  const attic = [
    [-16.1, -17.3],
    [-16.1, 22.9],
    [-8.96, 22.9],
    [-8.96, 22],
    [8.96, 22],
    [8.96, 22.9],
    [16.1, 22.9],
    [16.1, -17.3],
  ];
  prism(out, 'marble', attic, ROOF, 23.35, marble, { roofPaint: marbleLow });
  if (detail === 2) {
    belt(out, 'trim', attic, 0.25, 22.9, 23.3, marbleLow, { closed: true });
    const F = wallFace([-16.3, 22.9], [16.3, 22.9]);
    for (const [u0, u1, d] of [
      [1.6, 5.9, 0.12],
      [26.7, 31, 0.12],
      [8.7, 13.1, -0.78],
      [14.2, 18.4, -0.78],
      [19.5, 23.9, -0.78],
    ])
      fbox(out, 'trim', F, u0, u1, 20.1, 22.3, d - 0.12, d, field);
    for (const x of [2.4, 3.6, 8.3])
      for (const s of [1, -1])
        lathe(
          out,
          'trim',
          [x * s, 22.5],
          [
            [19.5, 0.36, 0.3],
            [21.6, 0.4, 0.3],
            [21.9, 0.14, 0.14],
            [22.3, 0.18, 0.18],
          ],
          5,
          marble,
        );
  }
  for (const s of [1, -1]) {
    block(out, 'marble', [13.1 * s - 2.25, 17.9, 13.1 * s + 2.25, 21.8], 23.35, 25.35, marble);
    for (const z of [13.25, -13.3])
      lathe(
        out,
        'marble',
        [13.2 * s, z],
        detail === 2
          ? [
              [23.35, 2.35, 2.35],
              [24.3, 2.35, 2.35],
              [25.5, 1.4, 1.4],
              [26.1, 0.3, 0.3],
            ]
          : [
              [23.35, 2.35, 2.35],
              [24.3, 2.2, 2.2],
              [26, 0.5, 0.5],
            ],
        detail === 2 ? 12 : 6,
        marbleLow,
      );
  }
  block(out, 'marble', [-8.9, 16.7, 8.9, 21.2], 23.35, 24.4, marble);
  block(out, 'marble', [-6.6, 16.7, 6.6, 20.8], 24.4, 25.5, marble);
  block(out, 'marble', [-3.05, 16.8, 3.05, 21.2], 24.4, 26.35, marble);
  if (detail === 2)
    for (const s of [1, -1])
      lathe(
        out,
        'trim',
        [6.1 * s, 20.3],
        [
          [25.5, 0.6, 0.6],
          [25.8, 0.35, 0.35],
          [26.1, 0.5, 0.5],
          [26.5, 0.38, 0.38],
          [26.7, 0.05, 0.05],
        ],
        8,
        marble,
      );
  // Cross-shaped platform with cut corners.
  const arm = [
    [8.9, 16.7],
    [8.9, 13.6],
    [13.6, 8.9],
    [16.7, 8.9],
    [16.7, -8.9],
    [13.6, -8.9],
    [8.9, -13.6],
    [8.9, -16.8],
  ];
  const deck = [...arm, ...mirror(arm).reverse()];
  if (detail === 2) {
    belt(out, 'marble', deck, 0, ROOF, 27, marble, { closed: true, bottom: false, from: -0.55 });
    const inner = grow(deck, -0.55, true);
    inner.forEach((a, i) => {
      const b = inner[(i + 1) % inner.length];
      quad4(
        out,
        'marble',
        [b[0], 26.05, b[1]],
        [a[0], 26.05, a[1]],
        [a[0], 27, a[1]],
        [b[0], 27, b[1]],
        marbleLow,
      );
    });
    cap(out, 'marble', inner, 26.05, marbleLow);
  } else prism(out, 'marble', deck, ROOF, 26.8, marble, { roofPaint: marbleLow });
}
const DOME = [
  [43.65, 10.95],
  [46.95, 10],
  [49.3, 9],
  [50.9, 8],
  [52.05, 7],
  [53.35, 5.5],
  [54.5, 4],
];
function dome(out, detail) {
  const sides = detail === 2 ? 30 : 18;
  lathe(
    out,
    'marble',
    [0, 0],
    [
      [26, 14.3, 14.3],
      [28.9, 13.9, 13.9],
    ],
    sides,
    marbleLow,
  );
  // Drum with twelve windows between paired columns.
  const R = 11.15 / Math.cos(7.5 * deg);
  for (let i = 0; i < 24; i++) {
    const step = 7.5,
      mid = i * 15;
    const [a, b] = [polar(R, mid - step), polar(R, mid + step)],
      F = wallFace(a, b),
      m = F.length / 2;
    wall(
      out,
      detail,
      'marble',
      a,
      b,
      28.9,
      39.3,
      marble,
      i % 2 ? [] : [{ u: m, w: 1.6, y: 31.7, h: 3.9, bars: [2, 3], recess: 0.35, bar: 0.03 }],
    );
    if (i % 2 || detail < 2) continue;
    const [l, r, y] = [m - 1.4, m + 1.4, 36.45];
    fbox(out, 'trim', F, l, r, 36.1, y, 0, 0.35, marbleLow, { bottom: true });
    tri(out, 'trim', F.P(l, y, 0.33), F.P(r, y, 0.33), F.P(m, 37.4, 0.33), marble);
    quad4(
      out,
      'trim',
      F.P(l, y, 0.33),
      F.P(m, 37.4, 0.33),
      F.P(m, 37.4, 0),
      F.P(l, y, 0),
      marbleLow,
    );
    quad4(
      out,
      'trim',
      F.P(m, 37.4, 0.33),
      F.P(r, y, 0.33),
      F.P(r, y, 0),
      F.P(m, 37.4, 0),
      marbleLow,
    );
  }
  for (let i = 0; i < 12; i++) {
    const a = 15 + i * 30;
    const F = wallFace(polar(1, a - 90), polar(1, a + 90));
    // F runs through the axis: u - 1 is the offset sideways, d the distance from the axis.
    const box = (h, y0, y1, d0, d1, paint, bottom) =>
      fbox(out, 'trim', F, 1 - h, 1 + h, y0, y1, d0, d1, paint, { bottom });
    box(1.45, 28.9, 31.2, 10.9, 13.65, marble, false);
    box(1.5, 38.3, 39.7, 10.9, 13.75, marbleLow, true);
    const tip = F.P(1, 42, 12.5);
    const e = [
      F.P(-0.5, 39.7, 13.75),
      F.P(2.5, 39.7, 13.75),
      F.P(2.5, 39.7, 10.9),
      F.P(-0.5, 39.7, 10.9),
    ];
    for (let k = 0; k < 4; k++) tri(out, 'trim', e[k], e[(k + 1) % 4], tip, marbleLow);
    for (const t of detail === 2 ? [-0.7, 0.7] : [0]) {
      const c = F.P(1 + t, 0, 13);
      column(out, detail, c[0], c[2], detail === 2 ? 0.36 : 0.75, 31.2, 38.3, 6);
    }
    if (detail === 2) {
      const c = F.P(1, 0, 12.5);
      lathe(
        out,
        'trim',
        [c[0], c[2]],
        [
          [41.2, 0.5, 0.5],
          [42.2, 0.42, 0.42],
          [42.95, 0.08, 0.08],
        ],
        4,
        marbleLow,
      );
    }
  }
  lathe(
    out,
    'marble',
    [0, 0],
    detail === 2
      ? [
          [39.2, 11.2, 11.2],
          [39.4, 11.75, 11.75],
          [39.8, 11.75, 11.75],
          [39.85, 11.05, 11.05],
          [43.4, 11.05, 11.05],
          [43.65, 11.35, 11.35],
        ]
      : [
          [39.2, 11.4, 11.4],
          [43.65, 11.1, 11.1],
        ],
    sides,
    domeStone,
  );
  const shell = detail === 2 ? DOME : [DOME[0], DOME[2], DOME[4], DOME[6]];
  lathe(
    out,
    'marble',
    [0, 0],
    shell.map(([y, r]) => [y, r, r]),
    sides,
    domeStone,
  );
  for (let i = 0; i < 12; i++) {
    const a = 15 + i * 30,
      F = wallFace(polar(1, a - 90), polar(1, a + 90));
    for (let k = 0; k + 1 < shell.length; k++) {
      const [[y0, r0], [y1, r1]] = [shell[k], shell[k + 1]],
        [w0, w1] = [0.1 * r0 + 0.05, 0.1 * r1 + 0.05],
        d = 0.24;
      quad4(
        out,
        'marble',
        F.P(1 - w0, y0 + d, r0 + d),
        F.P(1 + w0, y0 + d, r0 + d),
        F.P(1 + w1, y1 + d, r1 + d),
        F.P(1 - w1, y1 + d, r1 + d),
        marble,
      );
      if (detail < 2) continue;
      for (const s of [1, -1]) {
        const q = [
          F.P(1 + s * w0, y0 + d, r0 + d),
          F.P(1 + s * w0, y0 - 0.1, r0 - 0.15),
          F.P(1 + s * w1, y1 - 0.1, r1 - 0.15),
          F.P(1 + s * w1, y1 + d, r1 + d),
        ];
        quad4(out, 'marble', ...(s > 0 ? q : q.reverse()), marbleLow);
      }
    }
    if (detail < 2) continue;
    // Two rings of small round windows in stone frames.
    const D = wallFace(polar(1, a - 105), polar(1, a + 75));
    for (const [y, r, h, w] of [
      [46.35, 10.35, 0.85, 0.8],
      [50.6, 8.4, 0.7, 0.62],
    ]) {
      fbox(out, 'trim', D, 1 - w, 1 + w, y - h, y + h, r - 1.3, r + 0.1, marble);
      disc(out, D, 1, y, h * 0.55, r + 0.15, frame, 7);
    }
  }
  lantern(out, detail);
}
function lantern(out, detail) {
  const n = detail === 2 ? 12 : 8;
  const L = (list, slot, paint, sides = n, options = {}) =>
    lathe(
      out,
      slot,
      [0, 0],
      list.map(([y, r]) => [y, r, r]),
      sides,
      paint,
      options,
    );
  L(
    [
      [54.3, 3.9],
      [55.4, 3.9],
      [55.4, 3.6],
    ],
    'marble',
    marble,
  );
  L(
    [
      [55.3, 2.85],
      [56.6, 2.75],
    ],
    'marble',
    marbleLow,
  );
  L(
    [
      [56.6, 1.7],
      [60.5, 1.7],
    ],
    'glass',
    rgb('a79a72'),
    8,
  );
  for (let i = 0; i < 8 && detail === 2; i++) {
    const [x, z] = polar(2.3, 22.5 + i * 45);
    column(out, detail, x, z, 0.26, 56.6, 60.5, 5);
  }
  L(
    [
      [60.5, 2.7],
      [61.2, 2.8],
      [61.4, 2.3],
      [62.1, 2.1],
    ],
    'marble',
    marble,
    n,
    { capBottom: true },
  );
  if (detail === 2)
    for (let i = 0; i < 8; i++) {
      const [x, z] = polar(2.4, 22.5 + i * 45);
      lathe(
        out,
        'gold',
        [x, z],
        [
          [61.2, 0.16, 0.16],
          [62.2, 0.05, 0.05],
        ],
        4,
        gold,
      );
      const [u, v] = polar(3.7, i * 45);
      lathe(
        out,
        'trim',
        [u, v],
        [
          [55.4, 0.25, 0.25],
          [56.5, 0.1, 0.1],
        ],
        4,
        marble,
      );
    }
  L(
    [
      [62.05, 1.7],
      [62.5, 1.25],
      [63.4, 0.7],
      [64.9, 0.38],
    ],
    'gold',
    gold,
    detail === 2 ? 8 : n,
  );
  if (detail === 2) sphere(out, 'gold', [0, 65.6, 0], [0.68, 0.68, 0.68], gold, 8, 5);
  else
    L(
      [
        [64.8, 0.55],
        [66.2, 0.5],
      ],
      'gold',
      gold,
    );
}
/** Four gilded horses with chariot, driver and two leading figures. */
function quadriga(out, detail) {
  const y = 26.35;
  const B = (a, b, w, h) => beam(out, 'gold', a, b, w, h, gold);
  for (const x of [-2.3, -0.8, 0.8, 2.3]) {
    const turn = x * 0.1;
    B([x, y + 1.35, 18.9], [x + turn, y + 1.45, 20.5], 0.5, 0.62);
    if (detail === 1) continue;
    B([x + turn, y + 1.5, 20.35], [x + turn * 1.4, y + 2.35, 20.8], 0.28, 0.46);
    B([x + turn * 1.4, y + 2.4, 20.7], [x + turn * 1.8, y + 1.95, 21.25], 0.22, 0.28);
    for (const [dx, z, k] of [
      [-0.16, 19, 0],
      [0.16, 19.05, 0],
      [-0.16, 20.35, 0],
      [0.16, 20.45, 0.45],
    ])
      B([x + dx, y, z + k * 0.7], [x + dx, y + 1.25, z], 0.13, 0.16);
  }
  fbox(
    out,
    'gold',
    wallFace([-0.75, 18.2], [0.75, 18.2]),
    0,
    1.5,
    y + 0.45,
    y + 1.5,
    -1.1,
    0,
    gold,
    { bottom: true },
  );
  const figure = (x, z, y0, h) =>
    lathe(
      out,
      'gold',
      [x, z],
      [
        [y0, 0.36, 0.36],
        [y0 + h * 0.55, 0.26, 0.26],
        [y0 + h * 0.8, 0.3, 0.24],
        [y0 + h * 0.86, 0.1, 0.1],
        [y0 + h, 0.17, 0.17],
      ],
      detail === 2 ? 7 : 4,
      gold,
    );
  figure(0, 17.7, y + 1, 2.2);
  if (detail < 2) return;
  figure(1.55, 20.7, y, 1.9);
  figure(-1.55, 20.7, y, 1.9);
  B([0.2, y + 2.7, 17.8], [0.85, y + 3, 18], 0.12, 0.12);
  B([0.85, y + 2.2, 18], [0.95, y + 4.3, 18], 0.09, 0.09);
  for (const s of [1, -1])
    lathe(
      out,
      'gold',
      [0.95 * s, 17.7],
      [
        [y, 0.12, 0.6],
        [y + 1.2, 0.12, 0.6],
      ],
      6,
      gold,
    );
}
/** Low saucer domes on the wings, roof lights beside the dome and the roof of the north wing. */
function roofs(out, detail) {
  const n = detail === 2 ? 22 : 12;
  for (const s of [1, -1]) {
    const c = [48.35 * s, 0];
    lathe(
      out,
      'lead',
      c,
      [
        [20, 9.3, 9.3],
        [23, 9.1, 9.1],
        [25.2, 5.3, 5.3],
      ],
      n,
      lead,
      { capTop: false },
    );
    lathe(
      out,
      'lead',
      c,
      [
        [25.1, 5.32, 5.32],
        [26.9, 5.32, 5.32],
      ],
      n,
      copper,
    );
    lathe(
      out,
      'lead',
      c,
      [
        [26.85, 5, 5],
        [28.1, 0.8, 0.8],
      ],
      n,
      lead,
    );
    lathe(
      out,
      'lead',
      c,
      [
        [27.9, 0.7, 0.7],
        [30.6, 0.2, 0.2],
      ],
      detail === 2 ? 7 : 4,
      copper,
    );
    if (detail === 2)
      lathe(
        out,
        'trim',
        c,
        [
          [30.4, 0.11, 0.11],
          [40.5, 0.05, 0.05],
        ],
        4,
        rgb('d9d9d6'),
      );
    const [x0, x1] = s > 0 ? [16.5, 31.7] : [-31.7, -16.5];
    const pane = rgb('7d8b93');
    quad4(out, 'glass', [x0, 22.6, 5], [x1, 22.6, 5], [x1, 24.4, 0], [x0, 24.4, 0], pane);
    quad4(out, 'glass', [x1, 22.6, -5], [x0, 22.6, -5], [x0, 24.4, 0], [x1, 24.4, 0], pane);
    for (const z of [5, -5]) plate(out, 'lead', z > 0 ? 'S' : 'N', z, x0, x1, 20.05, 22.6, lead);
    const e = s > 0 ? 'E' : 'W';
    plate(out, 'lead', e, 31.7 * s, -5, 5, 20.05, 22.6, lead);
    const [a, b] = line(e, 31.7 * s, -5, 5);
    tri(out, 'lead', [a[0], 22.6, a[1]], [b[0], 22.6, b[1]], [31.7 * s, 24.4, 0], lead);
  }
  // North wing: stepped half cone behind a low gable.
  const k = detail === 2 ? 14 : 7;
  const ring = (r) => [
    [r, -39.4],
    ...Array.from({ length: k + 1 }, (_, i) => [
      r * Math.cos((Math.PI * i) / k),
      -32 + r * Math.sin((Math.PI * i) / k),
    ]),
    [-r, -39.4],
  ];
  const steps = [
    [13.4, 20.05],
    [13.2, 21.7],
    [10, 23.4],
    [5.4, 25.9],
    [5.1, 27.7],
  ];
  for (let j = 0; j + 1 < steps.length; j++) {
    const [p, q] = [ring(steps[j][0]), ring(steps[j + 1][0])],
      [y0, y1] = [steps[j][1], steps[j + 1][1]];
    for (let i = 0; i + 1 < p.length; i++)
      quad4(
        out,
        'lead',
        [p[i + 1][0], y0, p[i + 1][1]],
        [p[i][0], y0, p[i][1]],
        [q[i][0], y1, q[i][1]],
        [q[i + 1][0], y1, q[i + 1][1]],
        lead,
      );
  }
  cap(out, 'lead', ring(5.1), 27.7, rgb('8a969d'));
  block(out, 'marble', [-12, -46, 12, -39.4], 20.05, 23.3, marble, {
    roof: 'tile',
    roofPaint: tile,
  });
  const gable = [
    [13, 20.05],
    [13, 25.1],
    [3, 29],
    [-3, 29],
    [-13, 25.1],
    [-13, 20.05],
  ];
  const N = wallFace([13, -39.9], [-13, -39.9]),
    S = wallFace([-13, -39.4], [13, -39.4]);
  panel(
    out,
    'marble',
    N,
    gable.map(([x, y]) => [13 - x, y]),
    [],
    marble,
  );
  panel(
    out,
    'marble',
    S,
    gable.map(([x, y]) => [x + 13, y]),
    [],
    marble,
  );
  gable.slice(0, 5).forEach((p, i) => {
    const q = gable[i + 1];
    quad4(
      out,
      'marble',
      [p[0], p[1], -39.4],
      [p[0], p[1], -39.9],
      [q[0], q[1], -39.9],
      [q[0], q[1], -39.4],
      marbleLow,
    );
  });
}

// ---- Steps and terraces -------------------------------------------------------------------------
function flight(out, detail, place, n, { d0, d1, w0, w1, y0, y1 }) {
  // Steps from (d0, y0) down to (d1, y1), growing from half width w0 to w1.
  for (let i = 0; i < n; i++) {
    const t = (i + 1) / n,
      d = d0 + (d1 - d0) * t,
      w = w0 + (w1 - w0) * t,
      y = y0 + ((y1 - y0) * i) / n;
    prism(
      out,
      'granite',
      place([
        [-w, d0 - 0.2],
        [w, d0 - 0.2],
        [w, d],
        [-w, d],
      ]),
      i + 1 < n ? y1 - 0.6 : G,
      y,
      granite,
    );
  }
}
function steps(out, detail) {
  const n = 2;
  const south = (list) => list.map(([w, d]) => [w, d]);
  prism(
    out,
    'granite',
    [
      [-10.2, 21.9],
      [10.2, 21.9],
      [10.2, 28],
      [-10.2, 28],
    ],
    G,
    2.65,
    granite,
  );
  flight(out, detail, south, detail === 2 ? 6 : n, {
    d0: 28,
    d1: 36,
    w0: 10.2,
    w1: 11.6,
    y0: 2.4,
    y1: 0.35,
  });
  flight(out, detail, south, detail === 2 ? 6 : n, {
    d0: 36,
    d1: 44,
    w0: 13,
    w1: 18.4,
    y0: 0.2,
    y1: -1.75,
  });
  for (const s of [1, -1]) {
    block(
      out,
      'granite',
      [Math.min(10.2 * s, 12.6 * s), 23.1, Math.max(10.2 * s, 12.6 * s), 32],
      G,
      3.25,
      granite,
    );
    prism(
      out,
      'granite',
      [
        [10.4 * s, 32],
        [12.6 * s, 32],
        [14.2 * s, 33.4],
        [16.4 * s, 33.4],
        [16.4 * s, 35.4],
        [12.6 * s, 35.4],
        [10.9 * s, 34],
      ],
      G,
      2.1,
      granite,
    );
    const out3 = (list) => list.map(([w, d]) => [d * s, w]);
    prism(
      out,
      'granite',
      out3([
        [-5.1, 65.5],
        [5.1, 65.5],
        [5.1, 70.6],
        [-5.1, 70.6],
      ]),
      G,
      2.85,
      granite,
    );
    flight(out, detail, out3, detail === 2 ? 4 : 2, {
      d0: 70.6,
      d1: 74,
      w0: 5.1,
      w1: 8.6,
      y0: 2.6,
      y1: 1.65,
    });
    flight(out, detail, out3, detail === 2 ? 5 : 2, {
      d0: 74,
      d1: 81,
      w0: 9,
      w1: 11.2,
      y0: 1.65,
      y1: 0.05,
    });
    for (const z of [1, -1]) {
      if (detail === 2)
        block(
          out,
          'granite',
          [
            Math.min(65.75 * s, 72 * s),
            Math.min(5.1 * z, 6.1 * z),
            Math.max(65.75 * s, 72 * s),
            Math.max(5.1 * z, 6.1 * z),
          ],
          G,
          3.4,
          granite,
        );
      if (detail === 2)
        block(
          out,
          'granite',
          [
            Math.min(74.4 * s, 77.6 * s),
            Math.min(8.8 * z, 11.2 * z),
            Math.max(74.4 * s, 77.6 * s),
            Math.max(8.8 * z, 11.2 * z),
          ],
          G,
          3.05,
          granite,
        );
      if (detail === 2) lamp(out, 76 * s, 10 * z, 3.05);
    }
    if (detail === 2) lamp(out, 15.3 * s, 34.4, 2.1);
    // Balustrade along the south terrace.
    const path =
      detail === 2
        ? [
            [20.3, 21.3],
            [23.4, 21.8],
            [25.4, 24.7],
            [36, 24.7],
            [36, 26.6],
            [61.5, 26.6],
            [61.5, 24.7],
            [76.6, 24.7],
            [76.6, 22.3],
            [84, 22.3],
          ]
        : [
            [20.3, 21.3],
            [25.4, 24.7],
            [76.6, 24.7],
            [84, 22.3],
          ];
    const p = s > 0 ? path : mirror(path).reverse();
    belt(out, 'granite', p, 0.3, G, 0.9, granite, { bottom: false, from: -0.3 });
    const inner = grow(p, -0.3, false);
    for (let i = 0; i + 1 < p.length; i++) {
      const [a, b] = [inner[i], inner[i + 1]];
      quad4(
        out,
        'granite',
        [b[0], -1, b[1]],
        [a[0], -1, a[1]],
        [a[0], 0.9, a[1]],
        [b[0], 0.9, b[1]],
        granite,
      );
    }
    const ground = [[16, 17.9], [84, 17.9], [84, 22.3], ...path.slice(0, -1).reverse(), [16, 21.3]];
    cap(out, 'granite', s > 0 ? ground : mirror(ground), 0.06, rgb('c3bfb5'));
    plate(
      out,
      'granite',
      'N',
      17.9,
      Math.min(64.4 * s, 84 * s),
      Math.max(64.4 * s, 84 * s),
      G,
      0.06,
      granite,
    );
    plate(out, 'granite', s > 0 ? 'E' : 'W', 84 * s, 17.9, 22.3, G, 0.06, granite);

    // North steps with their side walls.
    block(
      out,
      'granite',
      [Math.min(7 * s, 9.8 * s), -52.4, Math.max(7 * s, 9.8 * s), -46.3],
      G,
      3.2,
      granite,
    );
    block(
      out,
      'granite',
      [Math.min(12.9 * s, 14 * s), -58.8, Math.max(12.9 * s, 14 * s), -51.6],
      G,
      2.55,
      granite,
    );
  }
  const north = (list) => list.map(([w, d]) => [w, -d]);
  prism(
    out,
    'granite',
    north([
      [-7, 46.3],
      [7, 46.3],
      [7, 48.6],
      [-7, 48.6],
    ]),
    G,
    2.6,
    granite,
  );
  flight(out, detail, north, detail === 2 ? 6 : 2, {
    d0: 48.6,
    d1: 52.4,
    w0: 7,
    w1: 7,
    y0: 2.4,
    y1: 1.6,
  });
  prism(
    out,
    'granite',
    north([
      [-13, 52.3],
      [13, 52.3],
      [13, 57.6],
      [-13, 57.6],
    ]),
    G,
    1.5,
    granite,
  );
  flight(out, detail, north, detail === 2 ? 4 : 2, {
    d0: 57.6,
    d1: 60,
    w0: 13,
    w1: 14,
    y0: 1.35,
    y1: 0.65,
  });
}
function lamp(out, x, z, y) {
  lathe(
    out,
    'gold',
    [x, z],
    [
      [y, 0.2, 0.2],
      [y + 3.6, 0.09, 0.09],
    ],
    4,
    frame,
  );
  lathe(
    out,
    'glass',
    [x, z],
    [
      [y + 3.5, 0.3, 0.3],
      [y + 4.1, 0.25, 0.25],
    ],
    6,
    rgb('eae6da'),
    { capBottom: true },
  );
}

/** Far view: the main volumes with their window rows as bands. */
function far(out) {
  const half = [
    [16.1, 22.6],
    [16.1, 18.6],
    [64.4, 18.6],
    [64.4, -18.6],
    [16.2, -18.6],
    [16.2, -46.1],
  ];
  const plan = [...half, ...mirror(half).reverse()];
  prism(out, 'granite', plan, G, BASE, granite, { top: false });
  prism(out, 'marble', plan, BASE, 21.1, marble, { roof: 'tile', roofPaint: tile });
  belt(out, 'trim', plan, 1, 18.5, ROOF, marbleLow, { closed: true });
  const tone = mix(marble, glass, 0.36);
  for (const [side, at, p, q] of [
    ['S', 18.6, 17.5, 62.5],
    ['S', 18.6, -62.5, -17.5],
    ['N', -18.6, 24, 62.5],
    ['N', -18.6, -62.5, -24],
    ['E', 64.4, -15.5, 15.5],
    ['W', -64.4, -15.5, 15.5],
    ['E', 16.2, -44.5, -21],
    ['W', -16.2, -44.5, -21],
    ['N', -46.1, -14.5, 14.5],
  ])
    for (const r of ['arch', 'main', 'top'])
      plate(
        out,
        'marble',
        side,
        at + (side === 'S' || side === 'E' ? 0.14 : -0.14),
        p,
        q,
        ROWS[r].y,
        ROWS[r].y + ROWS[r].h,
        tone,
      );
  for (const x of [-6, 0, 6])
    for (const [w, y0, y1, paint] of [
      [1.5, 10.35, 16.3, shade],
      [1, 2.7, 7.5, wood],
    ])
      plate(out, 'marble', 'S', 22.74, x - w, x + w, y0, y1, paint);
  block(out, 'marble', [-16.1, -17.3, 16.1, 22.6], 21.1, 23.35, marble);
  block(out, 'marble', [-6.6, 16, 6.6, 21], 23.35, 26.3, marble);
  for (const x of [13.1, -13.1])
    block(out, 'marble', [x - 2.2, 17.9, x + 2.2, 21.8], 23.35, 25.35, marble);
  block(out, 'gold', [-2.3, 17.8, 2.3, 20.9], 26.3, 28.6, gold);
  const arm = [
    [8.9, 16.7],
    [16.7, 8.9],
    [16.7, -8.9],
    [8.9, -16.8],
  ];
  prism(out, 'marble', [...arm, ...mirror(arm).reverse()], 21.1, 26.8, marble, {
    roofPaint: marbleLow,
  });
  const L = (list, slot, paint, sides = 12, c = [0, 0]) =>
    lathe(
      out,
      slot,
      c,
      list.map(([y, r]) => [y, r, r]),
      sides,
      paint,
    );
  L(
    [
      [26, 14.2],
      [28.9, 13.9],
    ],
    'marble',
    marbleLow,
  );
  L(
    [
      [28.9, 11.3],
      [43.65, 11.3],
    ],
    'marble',
    marble,
  );
  for (let i = 0; i < 12; i++) {
    const F = wallFace(polar(1, i * 30 - 75), polar(1, i * 30 + 105));
    for (const t of [-1.3, 1.3])
      quad4(
        out,
        'trim',
        ...(t > 0
          ? [
              [13.5, 28.9],
              [11, 28.9],
              [11, 40.5],
              [13.5, 40.5],
            ]
          : [
              [11, 28.9],
              [13.5, 28.9],
              [13.5, 40.5],
              [11, 40.5],
            ]
        ).map(([d, y]) => F.P(1 + t, y, d)),
        marbleLow,
      );
    quad4(
      out,
      'trim',
      F.P(-0.3, 28.9, 13.5),
      F.P(2.3, 28.9, 13.5),
      F.P(2.3, 40.5, 13.5),
      F.P(-0.3, 40.5, 13.5),
      marble,
    );
    quad4(
      out,
      'trim',
      F.P(-0.3, 40.5, 13.5),
      F.P(2.3, 40.5, 13.5),
      F.P(2.3, 42, 11),
      F.P(-0.3, 42, 11),
      marbleLow,
    );
    const D = wallFace(polar(1, i * 30 - 90), polar(1, i * 30 + 90));
    quad4(
      out,
      'glass',
      D.P(0.1, 31.7, 11.45),
      D.P(1.9, 31.7, 11.45),
      D.P(1.9, 35.6, 11.45),
      D.P(0.1, 35.6, 11.45),
      glass,
    );
  }
  L([DOME[0], DOME[2], DOME[4], DOME[6]], 'marble', domeStone);
  L(
    [
      [54.3, 3.8],
      [56.4, 2.8],
    ],
    'marble',
    marble,
    8,
  );
  L(
    [
      [56.4, 2.3],
      [61.8, 2.5],
    ],
    'marble',
    mix(marble, shade, 0.35),
    8,
  );
  L(
    [
      [61.8, 1.8],
      [63.4, 0.7],
      [66.2, 0.5],
    ],
    'gold',
    gold,
    6,
  );
  for (const s of [1, -1]) {
    const c = [48.35 * s, 0];
    L(
      [
        [21.1, 9.3],
        [23, 9.1],
        [25.2, 5.3],
      ],
      'lead',
      lead,
      10,
      c,
    );
    L(
      [
        [25.1, 5.32],
        [26.9, 5.32],
        [28, 0.8],
      ],
      'lead',
      copper,
      10,
      c,
    );
    block(
      out,
      'glass',
      [Math.min(16.5 * s, 31.7 * s), -4, Math.max(16.5 * s, 31.7 * s), 4],
      21.1,
      23.6,
      rgb('7d8b93'),
    );
    block(
      out,
      'granite',
      [Math.min(64 * s, 76 * s), -6, Math.max(64 * s, 76 * s), 6],
      G,
      1.7,
      granite,
    );
  }
  L(
    [
      [21.1, 12.5],
      [23.4, 10],
      [27, 5],
    ],
    'lead',
    lead,
    12,
    [0, -31],
  );
  block(out, 'marble', [-12, -46, 12, -39.4], 21.1, 25, marble, { roof: 'tile', roofPaint: tile });
  block(out, 'granite', [-11, 22, 11, 33], G, 1.6, granite);
  block(out, 'granite', [-11, -57, 11, -46], G, 1.5, granite);
}
function make(out, detail) {
  if (!detail) return far(out);
  southFront(out, detail);
  wings(out, detail);
  northWing(out, detail);
  courses(out, detail);
  middle(out, detail);
  dome(out, detail);
  quadriga(out, detail);
  roofs(out, detail);
  steps(out, detail);
}
export const buildSkyline = (out) => make(out, 0);
export const buildDistrict = (out) => make(out, 1);
export const buildMaster = (out) => make(out, 2);
