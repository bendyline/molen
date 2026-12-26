import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  fbox,
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';

export const surfaces = {
  base: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.91 },
  metal: { slot: 'wall', graph: 'metal_painted', roughness: 0.42 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.6 },
  membrane: { slot: 'roof', graph: 'membrane', roughness: 0.91 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.2 },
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
// Meters in the theater's own frame: +z towards South 2nd Street, -z towards the river, +x southeast.
const blue = rgb('294c90'),
  joint = rgb('1e3a74'),
  deep = rgb('17213f'),
  night = rgb('0f1526'),
  glass = rgb('33475c'),
  pale = rgb('b4cadb'),
  lit = rgb('d8e3ea'),
  frame = rgb('8f9fb3'),
  amber = rgb('dba927'),
  amberMid = rgb('b59a4a'),
  red = rgb('bd1219'),
  white = rgb('f1f0ee'),
  gravel = rgb('b7b5ae'),
  violet = rgb('4a3b78');
const G = -3;

/** Axis-parallel panel facing south (+z), north, west or east, between p and q along the wall. */
function plate(out, slot, side, at, p, q, y0, y1, paint) {
  const [a, b] = {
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
  }[side];
  quad4(out, slot, [a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]], paint);
}
/** Fine horizontal joints of the metal panels. */
function joints(out, detail, side, at, p, q, y0, y1) {
  if (detail < 2) return;
  const n = Math.round((y1 - y0) / 0.95);
  for (let i = 1; i < n; i++) {
    const y = y0 + ((y1 - y0) * i) / n;
    plate(out, 'metal', side, at, p, q, y - 0.03, y + 0.03, joint);
  }
}
/** Volume with a gravel roof behind a low metal rim; `open` names the sides left out. */
function volume(
  out,
  detail,
  [x0, z0, x1, z1],
  y0,
  y1,
  { open = '', bottom = false, lines = '' } = {},
) {
  const sides = { S: [z1, x0, x1], N: [z0, x0, x1], W: [x0, z0, z1], E: [x1, z0, z1] };
  for (const [side, [at, p, q]] of Object.entries(sides)) {
    if (!open.includes(side)) plate(out, 'metal', side, at, p, q, y0, y1, blue);
    if (lines.includes(side))
      joints(
        out,
        detail,
        side,
        at + (side === 'S' || side === 'E' ? 0.03 : -0.03),
        p,
        q,
        Math.max(y0, 0),
        y1,
      );
  }
  if (detail < 2) cap(out, 'membrane', rect(x0, z0, x1, z1), y1, gravel);
  else {
    const t = 0.35;
    cap(out, 'metal', rect(x0, z0, x1, z1), y1, blue, {
      holes: [rect(x0 + t, z0 + t, x1 - t, z1 - t)],
    });
    cap(out, 'membrane', rect(x0 + t, z0 + t, x1 - t, z1 - t), y1 - 0.3, gravel);
    const [a, b, c, d] = [x0 + t, z0 + t, x1 - t, z1 - t];
    plate(out, 'metal', 'N', d, a, c, y1 - 0.3, y1, blue);
    plate(out, 'metal', 'S', b, a, c, y1 - 0.3, y1, blue);
    plate(out, 'metal', 'E', a, b, d, y1 - 0.3, y1, blue);
    plate(out, 'metal', 'W', c, b, d, y1 - 0.3, y1, blue);
  }
  if (bottom) cap(out, 'metal', rect(x0, z0, x1, z1), y0, deep, { down: true });
}
/** Long window slots: [from, to, height above ground, 2 for a double slot]. */
function slots(out, detail, side, at, list, paint = pale) {
  if (!detail) return;
  const d = side === 'S' || side === 'E' ? 0.07 : -0.07;
  for (const [p, q, y, twice] of list)
    for (const lift of twice ? [0, -0.62] : [0]) {
      if (detail === 1 && lift) continue;
      const h = detail === 1 && twice ? 0.5 : 0.2;
      const mid = detail === 1 && twice ? y - 0.31 : y + lift;
      plate(out, 'glass', side, at + d, p, q, mid - h, mid + h, paint);
    }
}
/** Dark louver field. */
function louver(out, detail, side, at, p, q, y0, y1) {
  if (!detail) return;
  const s = side === 'S' || side === 'E' ? 1 : -1;
  plate(out, 'trim', side, at + 0.07 * s, p, q, y0, y1, night);
  if (detail === 2)
    for (let y = y0 + 0.2; y < y1 - 0.1; y += 0.3)
      plate(out, 'trim', side, at + 0.11 * s, p, q, y, y + 0.1, joint);
}

// ---- Round thrust stage -----------------------------------------------------------------------
const [CX, CZ, R, LOW, TOP] = [-21.7, 11.6, 26, 8.3, 27.2];
const deg = Math.PI / 180;
/** Point on the faceted drum at an angle in degrees, 0 towards the street and -90 northwest. */
function onDrum(detail, a, d = 0, r = R) {
  const step = tier(detail, 15, 7.5, 3),
    k = Math.min(-step, Math.floor((a + 1e-9) / step) * step);
  const reach = (r * Math.cos((step / 2) * deg)) / Math.cos((a - k - step / 2) * deg) + d;
  return [CX + reach * Math.sin(a * deg), CZ + reach * Math.cos(a * deg)];
}
function stops(detail, a0, a1, extra = []) {
  const step = tier(detail, 15, 7.5, 3);
  const list = [a0, a1, ...extra.filter((a) => a > a0 && a < a1)];
  for (let a = Math.ceil(a0 / step) * step; a < a1; a += step) if (a > a0) list.push(a);
  return [...new Set(list.map((a) => +a.toFixed(4)))].sort((p, q) => p - q);
}
/** Curved strip lying on the drum. */
function skin(out, detail, slot, a0, a1, y0, y1, d, paint, r = R) {
  const list = stops(detail, a0, a1);
  for (let i = 0; i + 1 < list.length; i++) {
    const [p, q] = [onDrum(detail, list[i], d, r), onDrum(detail, list[i + 1], d, r)];
    quad4(out, slot, [p[0], y0, p[1]], [q[0], y0, q[1]], [q[0], y1, q[1]], [p[0], y1, p[1]], paint);
  }
}
const CUT = { a0: -55.4, a1: -16.5, y0: LOW, y1: 16.05 };
const WINDOWS = [
  { a0: -43.9, a1: -20.7, y0: 17.6, y1: 21.1, recess: 0.16, blind: true },
  { a0: -71.3, a1: -61.6, y0: 13.3, y1: 15.8, n: 2 },
  { a0: -92, a1: -81.5, y0: 12.2, y1: 14.2, n: 3 },
  { a0: -126, a1: -106.5, y0: 13.2, y1: 14.8, n: 5 },
  { a0: -136.3, a1: -131.6, y0: 17.5, y1: 22.9, n: 1, bar: 1 },
  { a0: -165.1, a1: -150, y0: 13.7, y1: 15.6, n: 2 },
  { a0: -178.8, a1: -171.6, y0: 17.65, y1: 21.7, n: 2 },
];
const RIBBON = { a0: -175, a1: -61.5, y0: 10.3, y1: 11.5, n: 26, recess: 0.22 };

function drumWall(out, detail) {
  const holes = detail === 2 ? [CUT, ...WINDOWS, RIBBON] : detail ? [CUT] : [];
  const list = stops(
    detail,
    -180,
    0,
    holes.flatMap((o) => [o.a0, o.a1]),
  );
  const rows = Array.from({ length: 19 }, (_, i) => LOW + ((TOP - LOW) * (i + 1)) / 20);
  for (let i = 0; i + 1 < list.length; i++) {
    const [a, b] = [list[i], list[i + 1]],
      m = (a + b) / 2;
    const [p, q, p1, q1] = [
      onDrum(detail, a),
      onDrum(detail, b),
      onDrum(detail, a, 0.03),
      onDrum(detail, b, 0.03),
    ];
    let y = LOW;
    const piece = (v0, v1) => {
      if (v1 - v0 < 1e-4) return;
      quad4(
        out,
        'metal',
        [p[0], v0, p[1]],
        [q[0], v0, q[1]],
        [q[0], v1, q[1]],
        [p[0], v1, p[1]],
        blue,
      );
      if (detail === 2)
        for (const r of rows)
          if (r > v0 + 0.06 && r < v1 - 0.06)
            quad4(
              out,
              'metal',
              [p1[0], r - 0.03, p1[1]],
              [q1[0], r - 0.03, q1[1]],
              [q1[0], r + 0.03, q1[1]],
              [p1[0], r + 0.03, p1[1]],
              joint,
            );
    };
    for (const o of holes.filter((h) => h.a0 < m && h.a1 > m).sort((s, t) => s.y0 - t.y0)) {
      piece(y, o.y0);
      y = o.y1;
    }
    piece(y, TOP);
  }
  if (!detail) {
    skin(out, detail, 'metal', -60, -15, LOW, 16, 0.12, deep);
    skin(out, detail, 'metal', -175, -61.5, 10.2, 11.6, 0.12, mix(blue, pale, 0.45));
    return;
  }
  for (const o of [...WINDOWS, RIBBON]) {
    const n = o.n ?? 1;
    if (detail === 1) {
      if (!o.blind) skin(out, detail, 'glass', o.a0, o.a1, o.y0, o.y1, 0.07, mix(glass, pale, 0.5));
      continue;
    }
    const d = -(o.recess ?? 0.7);
    if (o.blind) {
      // Wide shallow field around the window over the entrance.
      skin(out, detail, 'metal', o.a0, -38.3, o.y0, o.y1, d, joint);
      skin(out, detail, 'metal', -27.1, o.a1, o.y0, o.y1, d, joint);
      skin(out, detail, 'glass', -38.3, -27.1, o.y0, o.y1, -0.9, pale);
      for (const a of [-34.6, -30.8])
        skin(out, detail, 'trim', a - 0.12, a + 0.12, o.y0, o.y1, -0.84, deep);
      reveal(out, { a0: -38.3, a1: -27.1, y0: o.y0, y1: o.y1 }, -0.9, d);
    } else {
      skin(
        out,
        detail,
        'glass',
        o.a0,
        o.a1,
        o.y0,
        o.y1,
        d,
        o === RIBBON ? mix(glass, pale, 0.55) : mix(glass, pale, 0.4),
      );
      for (let i = 1; i < n; i++) {
        const a = o.a0 + ((o.a1 - o.a0) * i) / n;
        skin(out, detail, 'trim', a - 0.16, a + 0.16, o.y0, o.y1, d + 0.06, deep);
      }
      if (o.bar) skin(out, detail, 'trim', o.a0, o.a1, 21.2, 21.4, d + 0.06, deep);
    }
    reveal(out, o, d, 0);
  }
}
/** Jambs, sill and head of an opening in the drum between two depths. */
function reveal(out, o, d, front) {
  const list = stops(2, o.a0, o.a1);
  const P = (a, y, e) => {
    const [x, z] = onDrum(2, a, e);
    return [x, y, z];
  };
  quad4(
    out,
    'metal',
    P(o.a0, o.y0, front),
    P(o.a0, o.y0, d),
    P(o.a0, o.y1, d),
    P(o.a0, o.y1, front),
    deep,
  );
  quad4(
    out,
    'metal',
    P(o.a1, o.y0, d),
    P(o.a1, o.y0, front),
    P(o.a1, o.y1, front),
    P(o.a1, o.y1, d),
    deep,
  );
  for (let i = 0; i + 1 < list.length; i++) {
    const [a, b] = [list[i], list[i + 1]];
    quad4(out, 'metal', P(a, o.y0, front), P(b, o.y0, front), P(b, o.y0, d), P(a, o.y0, d), deep);
    quad4(out, 'metal', P(a, o.y1, d), P(b, o.y1, d), P(b, o.y1, front), P(a, o.y1, front), deep);
  }
}
/** Entrance recess: a hollow wall of louvers with one blue box in front of it. */
function entrance(out, detail) {
  const A = onDrum(detail, CUT.a0),
    B = onDrum(detail, CUT.a1),
    M = [CX + 17.5 * Math.sin(-34 * deg), CZ + 17.5 * Math.cos(-34 * deg)];
  const C = [0, 1].map((i) => 2 * M[i] - (A[i] + B[i]) / 2);
  const n = detail === 2 ? 9 : 4;
  const arc = Array.from({ length: n + 1 }, (_, i) => {
    const t = i / n;
    return [0, 1].map((j) => (1 - t) ** 2 * A[j] + 2 * t * (1 - t) * C[j] + t * t * B[j]);
  });
  for (let i = 0; i < n; i++) {
    const F = wallFace(arc[i], arc[i + 1]);
    quad4(
      out,
      'metal',
      F.P(0, LOW),
      F.P(F.length, LOW),
      F.P(F.length, CUT.y1),
      F.P(0, CUT.y1),
      night,
    );
    for (let k = 0; k < (detail === 2 ? 8 : 4); k++) {
      const y = 8.45 + k * (detail === 2 ? 0.95 : 1.9),
        h = detail === 2 ? 0.5 : 0.95,
        q = 0.75;
      const f = (u, v, d) => F.P(u, v, d);
      quad4(
        out,
        'metal',
        f(0, y, q),
        f(F.length, y, q),
        f(F.length, y + h, q),
        f(0, y + h, q),
        mix(blue, deep, 0.35),
      );
      quad4(out, 'metal', f(0, y, 0), f(F.length, y, 0), f(F.length, y, q), f(0, y, q), deep);
      quad4(
        out,
        'metal',
        f(0, y + h, q),
        f(F.length, y + h, q),
        f(F.length, y + h, 0),
        f(0, y + h, 0),
        blue,
      );
      if (i === 0)
        quad4(out, 'metal', f(0, y, 0), f(0, y, q), f(0, y + h, q), f(0, y + h, 0), deep);
      if (i === n - 1)
        quad4(
          out,
          'metal',
          f(F.length, y, q),
          f(F.length, y, 0),
          f(F.length, y + h, 0),
          f(F.length, y + h, q),
          deep,
        );
    }
  }
  const rim = stops(detail, CUT.a0, CUT.a1).map((a) => onDrum(detail, a));
  const plan = [...rim, ...arc.slice(1, -1).reverse()];
  cap(out, 'metal', plan, CUT.y1, deep, { down: true });
  cap(out, 'metal', plan, LOW, deep);
  const at = (a, r) => [CX + r * Math.sin(a * deg), CZ + r * Math.cos(a * deg)];
  prism(
    out,
    'metal',
    [at(-48.4, 25), at(-34.2, 25), at(-32.5, 18.8), at(-50.5, 19.4)],
    7.9,
    12.3,
    blue,
    { bottom: true },
  );
}
function groundFloor(out, detail) {
  const r = 21.8;
  const list = stops(detail, -180, 0);
  for (let i = 0; i + 1 < list.length; i++) {
    const [p, q] = [onDrum(detail, list[i], 0, r), onDrum(detail, list[i + 1], 0, r)];
    quad4(
      out,
      'glass',
      [p[0], G, p[1]],
      [q[0], G, q[1]],
      [q[0], LOW, q[1]],
      [p[0], LOW, p[1]],
      detail ? glass : deep,
    );
  }
  const ring = stops(detail, -180, 0).map((a) => onDrum(detail, a));
  cap(out, 'metal', [...ring, [-19, 37.6], [-19.6, -14.4]], LOW, deep, { down: true });
  if (!detail) return;
  for (let a = -178; a <= -20; a += detail === 2 ? 3.95 : 15.8) {
    const p = onDrum(detail, a, 0.05, r),
      k = [Math.cos(a * deg) * 0.07, -Math.sin(a * deg) * 0.07];
    if (detail === 2)
      quad4(
        out,
        'trim',
        [p[0] - k[0], G, p[1] - k[1]],
        [p[0] + k[0], G, p[1] + k[1]],
        [p[0] + k[0], LOW, p[1] + k[1]],
        [p[0] - k[0], LOW, p[1] - k[1]],
        night,
      );
  }
  if (detail === 2) skin(out, detail, 'trim', -180, -16, 4.2, 4.4, 0.05, night, r);
  // Columns, and the tall boards with portraits between them, left without the pictures.
  for (const a of [-164.5, -158.5, -141, -129, -112, -98, -80, -62, -22]) {
    const [x, z] = onDrum(2, a, 0, 24.6);
    block(out, 'metal', [x - 0.4, z - 0.4, x + 0.4, z + 0.4], G, LOW, deep, { top: false });
  }
  for (const [a0, a1, tone] of [
    [-179.5, -166.5, 'b3b4b8'],
    [-157, -143, 'c0bcbf'],
    [-127, -113.5, '6d6a6c'],
    [-78, -65.5, 'a9a597'],
  ]) {
    const at = (a, d) => [CX + d * Math.sin(a * deg), CZ + d * Math.cos(a * deg)];
    const F = wallFace(at(a0, 24.7), at(a1, 24.7));
    fbox(out, 'metal', F, 0, F.length, G, 8.1, -0.4, 0, deep);
    quad4(
      out,
      'trim',
      F.P(0, 0.1, 0.05),
      F.P(F.length, 0.1, 0.05),
      F.P(F.length, 8.1, 0.05),
      F.P(0, 8.1, 0.05),
      rgb(tone),
    );
  }
}
const LETTERS = {
  A: [
    [0, 0, 0.5, 1],
    [0.5, 1, 1, 0],
    [0.22, 0.36, 0.78, 0.36],
  ],
  E: [
    [0, 0, 0, 1],
    [0, 1, 1, 1],
    [0, 0.5, 0.85, 0.5],
    [0, 0, 1, 0],
  ],
  G: [
    [1, 1, 0, 1],
    [0, 1, 0, 0],
    [0, 0, 1, 0],
    [1, 0, 1, 0.5],
    [1, 0.5, 0.55, 0.5],
  ],
  H: [
    [0, 0, 0, 1],
    [1, 0, 1, 1],
    [0, 0.5, 1, 0.5],
  ],
  I: [[0.5, 0, 0.5, 1]],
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
};
/** Flat letters on a facade: `place(i)` gives the lower left corner of each. */
function word(out, F, d, text, [w, h], t, paint, place) {
  [...text].forEach((ch, i) => {
    if (ch === ' ') return;
    const [u, y] = place(i);
    for (const [x0, y0, x1, y1] of LETTERS[ch]) {
      const a = [u + x0 * w, y + y0 * h],
        b = [u + x1 * w, y + y1 * h],
        len = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const e = [((b[0] - a[0]) / len) * t, ((b[1] - a[1]) / len) * t];
      quad4(
        out,
        'trim',
        F.P(a[0] - e[0] + e[1], a[1] - e[1] - e[0], d),
        F.P(b[0] + e[0] + e[1], b[1] + e[1] - e[0], d),
        F.P(b[0] + e[0] - e[1], b[1] + e[1] + e[0], d),
        F.P(a[0] - e[0] - e[1], a[1] - e[1] + e[0], d),
        paint,
      );
    }
  });
}
function banner(out, detail) {
  const [x0, x1, z] = [-28.5, -19.3, 37.85];
  block(out, 'metal', [x0, z - 0.5, x1, z], G, 16.1, deep);
  plate(out, 'trim', 'S', z + 0.05, x0, x1, 0.8, 16.1, red);
  if (detail < 2) return;
  const F = wallFace([x0, z], [x1, z]);
  for (const [text, y] of [
    ['GUTHRIE', 9.95],
    ['THEATER', 8.7],
  ])
    word(out, F, 0.09, text, [0.72, 0.95], 0.06, white, (i) => [1.2 + i * 1.02, y]);
  // The sickle-shaped G over the name.
  const [u, v] = [4.55, 12.75],
    n = 16;
  const at = (t, r, s) => F.P(u + s + r * Math.cos(t), v + r * Math.sin(t), 0.09);
  for (let i = 0; i < n; i++) {
    const [t0, t1] = [0.9 + (4.9 * i) / n, 0.9 + (4.9 * (i + 1)) / n];
    quad4(
      out,
      'trim',
      at(t0, 1.25, 0),
      at(t1, 1.25, 0),
      at(t1, 0.86, 0.22),
      at(t0, 0.86, 0.22),
      white,
    );
  }
  tri(
    out,
    'trim',
    F.P(u + 0.15, v + 0.25, 0.09),
    F.P(u + 1.3, v - 0.5, 0.09),
    F.P(u + 1.3, v + 0.25, 0.09),
    white,
  );
}
function thrust(out, detail) {
  drumWall(out, detail);
  groundFloor(out, detail);
  if (detail) entrance(out, detail);
  // Straight ends between the round wall and the slab, with a notch on either side.
  plate(out, 'metal', 'S', CZ + R, CX, -18.2, detail ? 0 : G, TOP, blue);
  plate(out, 'metal', 'E', -18.2, 30.2, CZ + R, 24.5, TOP, blue);
  plate(out, 'metal', 'S', 30.2, -18.2, -14.9, 24.5, TOP, blue);
  cap(out, 'membrane', rect(-18.2, 30.2, -14.9, 37), 24.5, gravel);
  plate(out, 'glass', 'S', 37, -18.2, -14.9, 17.2, 24.5, pale);
  plate(out, 'metal', 'S', 35.6, -19, -14.9, G, 17.2, deep);
  plate(out, 'metal', 'E', -18.2, 37, CZ + R, 17.2, 24.5, blue);
  plate(out, 'metal', 'E', -18.2, 35.6, CZ + R, G, 17.2, blue);
  cap(out, 'metal', rect(-18.2, 35.6, -14.9, 37), 17.2, deep, { down: true });
  plate(out, 'metal', 'N', CZ - R, CX, -19.6, LOW, TOP, blue);
  plate(out, 'metal', 'E', -19.6, CZ - R, -6.5, 19.3, TOP, blue);
  plate(out, 'metal', 'E', -19.6, CZ - R, -13, LOW, 19.3, blue);
  plate(out, 'metal', 'N', -6.5, -19.6, -14.9, 19.3, TOP, blue);
  cap(out, 'membrane', rect(-19.6, -13, -14.9, -6.5), 19.3, gravel);
  plate(out, 'glass', 'N', -13, -19.6, -14.9, LOW, 19.3, mix(glass, pale, 0.55));
  cap(out, 'metal', rect(-19.6, -13, -14.9, -9), LOW, deep, { down: true });
  plate(out, 'glass', 'N', -9, -21.7, -14.9, G, LOW, glass);
  plate(out, 'glass', 'E', CX, CZ - 21.8, -9, G, LOW, glass);
  if (!detail) plate(out, 'metal', 'W', CX, CZ + 21.8, CZ + R, G, LOW, blue);
  // Banner side of the entrance: closed wall under the drum.
  if (detail) skin(out, detail, 'metal', CUT.a1, 0, G, LOW, 0, blue);
  const roof = [
    ...stops(detail, -180, 0).map((a) => onDrum(detail, a)),
    [-18.2, 37.6],
    [-18.2, 30.2],
    [-14.9, 30.2],
    [-14.9, -6.5],
    [-19.6, -6.5],
    [-19.6, -14.4],
  ];
  cap(out, 'membrane', roof, TOP - (detail === 2 ? 0.3 : 0), gravel);
  if (detail < 2) return;
  for (const [y, h] of [
    [24.4, 0.05],
    [20.6, 0.05],
  ])
    plate(out, 'trim', 'S', 37.05, -18.2, -14.9, y - h, y + h, frame);
  for (const x of [-17.1, -16])
    plate(out, 'trim', 'S', 37.06, x - 0.05, x + 0.05, 17.2, 24.5, frame);
  for (const y of [10.4, 12.6, 16.6])
    plate(out, 'trim', 'N', -13.05, -19.6, -14.9, y - 0.05, y + 0.05, frame);
  for (const x of [-18.1, -16.5])
    plate(out, 'trim', 'N', -13.06, x - 0.05, x + 0.05, LOW, 19.3, frame);
  plate(out, 'glass', 'N', -6.57, -19, -15, 20.4, 23.6, pale);
  const edge = stops(2, -180, 0);
  for (let i = 0; i + 1 < edge.length; i++) {
    const [p, q, s, t] = [
      onDrum(2, edge[i]),
      onDrum(2, edge[i + 1]),
      onDrum(2, edge[i], -0.35),
      onDrum(2, edge[i + 1], -0.35),
    ];
    quad4(
      out,
      'metal',
      [p[0], TOP, p[1]],
      [q[0], TOP, q[1]],
      [t[0], TOP, t[1]],
      [s[0], TOP, s[1]],
      blue,
    );
    quad4(
      out,
      'metal',
      [t[0], TOP - 0.3, t[1]],
      [s[0], TOP - 0.3, s[1]],
      [s[0], TOP, s[1]],
      [t[0], TOP, t[1]],
      blue,
    );
  }
  // Backs of the straight parapets.
  plate(out, 'metal', 'N', CZ + R, CX, -18.2, TOP - 0.3, TOP, blue);
  plate(out, 'metal', 'W', -18.2, 30.2, CZ + R, TOP - 0.3, TOP, blue);
  plate(out, 'metal', 'N', 30.2, -18.2, -14.9, TOP - 0.3, TOP, blue);
  plate(out, 'metal', 'S', CZ - R, CX, -19.6, TOP - 0.3, TOP, blue);
  plate(out, 'metal', 'W', -19.6, CZ - R, -6.5, TOP - 0.3, TOP, blue);
  plate(out, 'metal', 'S', -6.5, -19.6, -14.9, TOP - 0.3, TOP, blue);
  joints(out, detail, 'S', CZ + R + 0.03, CX, -18.2, 16.2, TOP);
  // Free-standing board with the season's programme, reaching under the drum.
  block(out, 'metal', [-47.4, 25, -38, 26.2], G, 7.9, deep);
  plate(out, 'trim', 'S', 26.25, -46.6, -38, 0, 7.8, violet);
}

// ---- Slab, low middle, bridge and tower -------------------------------------------------------
function slab(out, detail) {
  const [x0, z0, x1, z1] = [-14.9, -13.9, 1.2, 37.4];
  volume(out, detail, [x0, z0, x1, z1], G, 35.05, { lines: 'SNWE' });
  const [a, b, c] = [
    [-13.2, -9],
    [-8.4, -4.1],
    [-3.6, 0.7],
  ];
  slots(out, detail, 'S', z1, [
    [...a, 33.1],
    [...b, 32.2],
    [...b, 29.9],
    [...a, 27.2],
    [...a, 24],
    [...b, 24.3],
    [...c, 24.5],
    [...c, 23.5],
    [...a, 19.9, 2],
    [...b, 19.9, 2],
    [...c, 19.9, 2],
  ]);
  louver(out, detail, 'S', z1, -3.6, 0.9, 25.4, 27.8);
  const [d, e, f] = [
    [-13.7, -9.5],
    [-8.9, -4.4],
    [-4.2, 0.2],
  ];
  slots(out, detail, 'N', z0, [
    [...d, 32.7],
    [...f, 29.2],
    [...e, 25.2],
    [...d, 19.8, 2],
    [...e, 19.8, 2],
    [...d, 17.8],
    [...e, 17.2],
    [...d, 15.2],
    [...d, 12.3, 2],
    [...e, 12.3, 2],
    [...d, 8.2, 2],
    [...e, 8.2, 2],
  ]);
  louver(out, detail, 'N', z0, ...d, 5.2, 6.1);
  louver(out, detail, 'W', x0, -13.4, -8.2, 29.7, 31.2);
}
function middle(out, detail) {
  // Roof over the lobby between slab and tower; both fronts are set back below the bridges.
  cap(out, 'membrane', rect(1.2, -13.9, 15.7, 37), 24, gravel);
  plate(out, 'metal', 'S', 37, 1.2, 4.7, 9.6, 24, blue);
  plate(out, 'metal', 'S', 37, 4.7, 15.7, 9.6, 19.8, blue);
  plate(out, 'glass', 'S', 37, 4.7, 15.7, 19.8, 24, pale);
  plate(out, 'metal', 'N', -13.9, 1.2, 15.7, 12.8, 24, blue);
  cap(out, 'metal', rect(1.2, 33, 15.7, 37), 9.6, deep, { down: true });
  cap(out, 'metal', rect(1.2, -13.9, 15.7, -9), 12.8, deep, { down: true });
  plate(out, 'glass', 'S', 33, 1.2, 15.7, G, 9.6, glass);
  plate(out, 'glass', 'N', -9, 1.2, 15.7, G, 12.8, glass);
  if (detail < 2) return;
  for (let i = 1; i < 8; i++) {
    const x = 1.2 + i * 1.81;
    plate(out, 'trim', 'S', 33.05, x - 0.06, x + 0.06, G, 9.6, night);
    plate(out, 'trim', 'N', -9.05, x - 0.06, x + 0.06, G, 12.8, night);
    if (x > 5) plate(out, 'trim', 'S', 37.05, x - 0.05, x + 0.05, 19.8, 24, frame);
  }
  for (const y of [3, 6.2]) {
    plate(out, 'trim', 'S', 33.08, 1.2, 15.7, y - 0.05, y + 0.05, night);
    plate(out, 'trim', 'N', -9.08, 1.2, 15.7, y - 0.05, y + 0.05, night);
  }
}
/** Small framed window standing proud of a wall. */
function framed(out, detail, side, at, p, q, y0, y1, d = 0.3) {
  if (!detail) return;
  const s = side === 'S' || side === 'E' ? 1 : -1;
  const F = wallFace(
    ...{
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
    }[side],
  );
  if (detail === 2) fbox(out, 'trim', F, 0, q - p, y0, y1, 0, d, frame, { bottom: true });
  plate(
    out,
    'glass',
    side,
    at + s * (detail === 2 ? d + 0.05 : 0.08),
    p + 0.14,
    q - 0.14,
    y0 + 0.14,
    y1 - 0.14,
    pale,
  );
}
function endlessBridge(out, detail) {
  const [x0, x1, z0, z1] = [2.1, 14.3, -57.2, -13.9],
    LOWER = 13.2;
  // Side walls run on past the closed part and slope down to a point.
  for (const [side, x] of [
    ['W', x0],
    ['E', x1],
  ]) {
    const ring = [
      [z1, LOWER],
      [z1, 24.3],
      [z0, 24.3],
      [z0, 17.8],
      [-60.2, 17.8],
      [-67.4, 14],
      [-67.4, LOWER],
    ];
    const F = side === 'W' ? wallFace([x, 0], [x, 1]) : wallFace([x, 1], [x, 0]);
    const list = ring.map(([z, y]) => [side === 'W' ? z : 1 - z, y]);
    for (const part of [
      [0, 1, 2, 3],
      [0, 3, 4],
      [0, 4, 5, 6],
    ])
      for (let i = 1; i + 1 < part.length; i++) {
        const t = [list[part[0]], list[part[i]], list[part[i + 1]]];
        const ccw =
          (t[1][0] - t[0][0]) * (t[2][1] - t[0][1]) - (t[1][1] - t[0][1]) * (t[2][0] - t[0][0]) > 0;
        const [p, q, r] = (ccw ? t : [t[0], t[2], t[1]]).map(([u, y]) => F.P(u, y, 0));
        tri(out, 'metal', p, q, r, blue);
      }
    const e = side === 'W' ? 0.45 : -0.45;
    quad4(
      out,
      'metal',
      ...(side === 'W'
        ? [
            [x, 17.8, z0],
            [x + e, 17.8, z0],
            [x + e, 17.8, -60.2],
            [x, 17.8, -60.2],
          ]
        : [
            [x + e, 17.8, z0],
            [x, 17.8, z0],
            [x, 17.8, -60.2],
            [x + e, 17.8, -60.2],
          ]),
      blue,
    );
    quad4(
      out,
      'metal',
      ...(side === 'W'
        ? [
            [x, 17.8, -60.2],
            [x + e, 17.8, -60.2],
            [x + e, 14, -67.4],
            [x, 14, -67.4],
          ]
        : [
            [x + e, 17.8, -60.2],
            [x, 17.8, -60.2],
            [x, 14, -67.4],
            [x + e, 14, -67.4],
          ]),
      blue,
    );
    plate(out, 'metal', side === 'W' ? 'E' : 'W', x + e, -60.2, z0, 13.6, 17.8, deep);
    const V = [
      [x + e, 13.6, -60.2],
      [x + e, 17.8, -60.2],
      [x + e, 14, -67.4],
      [x + e, 13.6, -67.4],
    ];
    quad4(out, 'metal', ...(side === 'W' ? [...V].reverse() : V), deep);
    if (detail === 2) {
      const s = side === 'W' ? -0.03 : 0.03;
      joints(out, detail, side, x + s, z0, z1, 17.8, 24.3);
      joints(out, detail, side, x + s, -60.2, z1, LOWER, 17.8);
    }
  }
  if (detail < 2) cap(out, 'membrane', rect(x0, z0, x1, z1), 24.3, gravel);
  else {
    cap(out, 'metal', rect(x0, z0, x1, z1), 24.3, blue, {
      holes: [rect(x0 + 0.35, z0 + 0.35, x1 - 0.35, z1)],
    });
    cap(out, 'membrane', rect(x0 + 0.35, z0 + 0.35, x1 - 0.35, z1), 24, gravel);
    plate(out, 'metal', 'E', x0 + 0.35, z0 + 0.35, z1, 24, 24.3, blue);
    plate(out, 'metal', 'W', x1 - 0.35, z0 + 0.35, z1, 24, 24.3, blue);
    plate(out, 'metal', 'S', z0 + 0.35, x0 + 0.35, x1 - 0.35, 24, 24.3, blue);
  }
  // Closed end with the tall doorway, then the stepped terrace.
  const t = 0.45;
  if (detail === 2) {
    plate(out, 'metal', 'N', z0, x0, 9.8, 16.8, 24.3, blue);
    plate(out, 'metal', 'N', z0, 13.4, x1, 16.8, 24.3, blue);
    plate(out, 'metal', 'N', z0, 9.8, 13.4, 23.8, 24.3, blue);
    cap(out, 'metal', rect(9.8, z0, 13.4, z0 + 2.4), 23.8, deep, { down: true });
    plate(out, 'glass', 'N', z0 + 2.4, 9.8, 13.4, 16.8, 23.8, deep);
    plate(out, 'glass', 'N', z0 + 2.35, 10.4, 12.2, 16.8, 19.4, pale);
    plate(out, 'metal', 'E', 9.8, z0, z0 + 2.4, 16.8, 23.8, deep);
    plate(out, 'metal', 'W', 13.4, z0, z0 + 2.4, 16.8, 23.8, deep);
    cap(out, 'base', rect(9.8, z0, 13.4, z0 + 2.4), 16.8, frame);
  } else {
    plate(out, 'metal', 'N', z0, x0, x1, detail ? 16.8 : 15, 24.3, blue);
    if (detail) plate(out, 'metal', 'N', z0 - 0.08, 9.8, 13.4, 16.8, 24, night);
  }
  const n = tier(detail, 1, 3, 8);
  for (let i = 0; i < n; i++) {
    const a = z0 - (10.2 * i) / n,
      b = z0 - (10.2 * (i + 1)) / n,
      y = n === 1 ? 15 : 16.8 - (2.9 * i) / (n - 1);
    cap(out, 'base', rect(x0 + t, b, x1 - t, a), y, frame);
    if (n > 1)
      plate(
        out,
        'base',
        'N',
        b,
        x0 + t,
        x1 - t,
        i + 1 < n ? 16.8 - (2.9 * (i + 1)) / (n - 1) : LOWER,
        y,
        frame,
      );
    else plate(out, 'base', 'N', b, x0 + t, x1 - t, LOWER, y, frame);
  }
  plate(out, 'metal', 'N', -67.4, x0, x0 + t, LOWER, 14, blue);
  plate(out, 'metal', 'N', -67.4, x1 - t, x1, LOWER, 14, blue);
  cap(out, 'metal', rect(x0, -67.4, x1, z1), LOWER, deep, { down: true });
  // Steel truss that carries the bridge.
  if (detail < 2) {
    if (detail)
      block(out, 'trim', [x0 + 1.2, -44, x1 - 1.2, z1], 10.4, LOWER, night, {
        top: false,
        bottom: true,
      });
    if (detail)
      for (const x of [x0 + 0.2, x1 - 1.2])
        block(out, 'metal', [x, -15.4, x + 1, -14.3], G, 10.4, deep, { top: false });
  } else {
    const steel = rgb('2a2f3d');
    block(out, 'trim', [x0 + 0.8, -63, x1 - 0.8, z1], 12.7, LOWER, night, {
      top: false,
      bottom: true,
    });
    for (const x of [x0 + 1.3, x1 - 1.3]) {
      beam(out, 'trim', [x, 10.55, -44], [x, 10.55, -13.9], 0.4, 0.4, steel);
      for (let i = 0; i < 6; i++) {
        const [a, b] = [-44 + i * 5.02, -44 + (i + 1) * 5.02];
        beam(
          out,
          'trim',
          [x, i % 2 ? 10.55 : 12.7, a],
          [x, i % 2 ? 12.7 : 10.55, b],
          0.28,
          0.28,
          steel,
        );
      }
    }
    for (let i = 0; i < 7; i++) {
      const z = -43.8 + i * 4.95;
      beam(out, 'trim', [x0 + 1.3, 10.55, z], [x1 - 1.3, 10.55, z], 0.26, 0.26, steel);
    }
    for (const x of [x0 + 0.2, x1 - 1.2])
      block(out, 'metal', [x, -15.4, x + 1, -14.3], G, 13, deep);
  }
  if (!detail) return;
  // The light joint climbs along the west side, with framed windows above and below it.
  const line = (z) => 17.9 + ((z + 57.2) / 42.7) * 1.95;
  const stopsZ = [-56.8, -48.7, -43, -35.2, -32.5, -20.8, -16.8, -14.2];
  for (let i = 0; i + 1 < stopsZ.length; i += 2) {
    const [a, b] = [stopsZ[i], stopsZ[i + 1]],
      x = x0 - 0.07;
    quad4(
      out,
      'glass',
      [x, line(a) - 0.14, a],
      [x, line(b) - 0.14, b],
      [x, line(b) + 0.14, b],
      [x, line(a) + 0.14, a],
      lit,
    );
  }
  for (const w of [
    [-48.6, -43.1, 17.2, 20.4],
    [-39.7, -37.7, 15, 17.1],
    [-35.1, -32.6, 18.4, 19.9],
    [-30.2, -28.4, 15.2, 17.4],
    [-28, -26.5, 20.5, 21.9],
    [-26.2, -23.9, 15.5, 16.7],
    [-20.7, -16.9, 19.1, 20.6],
    [-15.9, -14.2, 15.6, 16.5],
  ])
    framed(out, detail, 'W', x0, ...w);
}
function tower(out, detail) {
  volume(out, detail, [15.7, -14, 49.9, 16], G, 27.1, { open: 'S', lines: 'NWE' });
  slots(out, detail, 'N', -14, [
    [16.6, 20.8, 11.8, 2],
    [24, 28.3, 11.8],
    [29, 33.3, 11.8, 2],
    [34, 38.3, 12.4],
    [21, 25.3, 9],
    [36, 40.3, 9],
    [18.7, 27.5, 7.4, 2],
    [31, 40.3, 6.2, 2],
    [42, 48, 10.6, 2],
  ]);
  louver(out, detail, 'N', -14, 16.6, 19.6, 4.4, 5.4);
  volume(out, detail, [15.7, 16, 50, 37.5], G, 51.6, { lines: 'SNWE' });
  // River side.
  slots(
    out,
    detail,
    'N',
    16,
    [
      [27.6, 49.3, 36.6, 2],
      [38.6, 43.9, 37.9],
      [21.9, 27.3, 37.2],
      [27.6, 33, 35.4],
      [16.2, 21.6, 36],
      [16.2, 27.6, 49.4],
      [16.2, 21.9, 48.6],
    ],
    rgb('d9bd6a'),
  );
  // Street side.
  slots(
    out,
    detail,
    'S',
    37.5,
    [
      [22.5, 27.8, 39],
      [22.5, 27.8, 38.1],
      [28.1, 45.3, 37.2, 2],
      [33.8, 39.2, 38.7],
      [39.2, 45.3, 38.3],
    ],
    rgb('d3a765'),
  );
  louver(out, detail, 'S', 37.5, 28.4, 49.7, 31, 33.7);
  louver(out, detail, 'S', 37.5, 28.4, 35.2, 25.6, 28.1);
  if (detail) {
    const F = wallFace([24.5, 37.5], [27.8, 37.5]);
    fbox(out, 'metal', F, 0, 3.3, 40.5, 49.6, 0, 0.35, deep, { bottom: true });
    plate(out, 'glass', 'S', 37.9, 25.7, 27.7, 40.6, 49.5, rgb('d9a75c'));
    const H = wallFace([15.7, 29.4], [15.7, 32.8]);
    fbox(out, 'metal', H, 0, 3.4, 39.5, 48.7, 0, 0.3, deep, { bottom: true });
    plate(out, 'glass', 'W', 15.35, 29.5, 32.7, 39.6, 48.6, amber);
    if (detail === 2)
      for (let y = 41.4; y < 48; y += 1.8) {
        plate(out, 'trim', 'W', 15.31, 29.5, 32.7, y - 0.05, y + 0.05, amberMid);
        plate(out, 'trim', 'S', 37.94, 25.7, 27.7, y + 0.95, y + 1.05, amberMid);
      }
    slots(out, detail, 'W', 15.7, [[17, 22, 35.4]]);
  }
  if (detail)
    block(out, 'metal', [50, 27, 53, 37], G, 5.6, deep, { roof: 'membrane', roofPaint: gravel });
}
/** Amber glass box of the upper lobby, standing out over the river side. */
function amberBox(out, detail) {
  const [x0, z0, x1, z1, y0, y1] = [12.2, 11.2, 28.4, 16.3, 37.1, 44.7];
  block(out, 'glass', [x0, z0, x1, z1], y0, y1, amber, { bottom: true });
  if (!detail) return;
  const [a, b] = [39.4, 42.3];
  plate(out, 'glass', 'N', z0 - 0.06, x0, x1, a, b, amberMid);
  plate(out, 'glass', 'W', x0 - 0.06, z0, z1, a, b, amberMid);
  plate(out, 'glass', 'E', x1 + 0.06, z0, z1, a, b, amberMid);
  if (detail < 2) return;
  const bar = rgb('8d6c1d');
  for (let i = 0; i <= 8; i++) {
    const x = x0 + ((x1 - x0) * i) / 8;
    plate(out, 'trim', 'N', z0 - 0.1, Math.max(x0, x - 0.05), Math.min(x1, x + 0.05), y0, y1, bar);
  }
  for (const y of [a, b, y0 + 0.08, y1 - 0.08]) {
    plate(out, 'trim', 'N', z0 - 0.13, x0, x1, y - 0.06, y + 0.06, bar);
    plate(out, 'trim', 'W', x0 - 0.13, z0, z1, y - 0.06, y + 0.06, bar);
  }
  plate(out, 'trim', 'W', x0 - 0.1, 13.7, 13.8, y0, y1, bar);
}
/** Bridge over South 2nd Street to the scenery building. */
function skyway(out, detail) {
  const [x0, x1, z0, z1] = [2.9, 14.5, 37, 65];
  volume(out, detail, [x0, z0, x1, z1], 9.5, 19.7, { open: 'N', bottom: true, lines: 'WE' });
  framed(out, detail, 'W', x0, 42.4, 43.6, 10.6, 14.7, 0.12);
  framed(out, detail, 'W', x0, 58.1, 60.9, 10.8, 14.3, 0.12);
}
function masts(out, detail) {
  for (const [x, z, w, y0, y1] of [
    [-10.8, 31.7, 1.05, 34.7, 53.9],
    [33, 27, 1, 51.3, 76.9],
  ]) {
    block(out, 'trim', [x - w, z - w, x + w, z + w], y0, y1, rgb('1c2130'));
    if (!detail) continue;
    const text = 'GUTHRIE THEATER',
      pitch = (y1 - y0 - 1.2) / text.length;
    for (const s of [-1, 1]) {
      const F =
        s < 0 ? wallFace([x - w, z - w], [x - w, z + w]) : wallFace([x + w, z + w], [x + w, z - w]);
      if (detail === 1)
        quad4(
          out,
          'trim',
          F.P(w * 0.65, y0 + 1, 0.06),
          F.P(w * 1.35, y0 + 1, 0.06),
          F.P(w * 1.35, y1 - 0.8, 0.06),
          F.P(w * 0.65, y1 - 0.8, 0.06),
          rgb('6d5f63'),
        );
      else
        word(out, F, 0.05, text, [w * 0.95, pitch * 0.68], 0.09, rgb('e2b9a8'), (i) => [
          w * 0.525,
          y1 - 0.9 - (i + 1) * pitch + pitch * 0.2,
        ]);
    }
    if (detail === 2)
      for (const side of ['S', 'N'])
        for (let y = y0 + 0.8; y < y1 - 0.8; y += 1.6) {
          const at = z + (side === 'S' ? w + 0.05 : -w - 0.05);
          plate(out, 'trim', side, at, x - w + 0.15, x + w - 0.15, y, y + 0.12, rgb('4a5063'));
        }
  }
}
function make(out, detail) {
  thrust(out, detail);
  banner(out, detail);
  slab(out, detail);
  middle(out, detail);
  endlessBridge(out, detail);
  tower(out, detail);
  amberBox(out, detail);
  skyway(out, detail);
  masts(out, detail);
}
export const buildSkyline = (out) => make(out, 0);
export const buildDistrict = (out) => make(out, 1);
export const buildMaster = (out) => make(out, 2);
