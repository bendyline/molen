import { sphere } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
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
  base: { slot: 'foundation', graph: 'stone_granite', roughness: 0.92 },
  stone: { slot: 'wall', graph: 'stone_limestone', roughness: 0.9 },
  copper: { slot: 'roof', graph: 'metal_copper', roughness: 0.62 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.8 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.6 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.25 },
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

// Meters around the axis of the great dome: +z is the entrance front, +x the north side.
const stone = rgb('c3bdb0'),
  shade = rgb('a39c8f'),
  relief = rgb('b0a899'),
  baseStone = rgb('aea798'),
  copper = rgb('5f534c'),
  rib = rgb('483f3b'),
  roofGray = rgb('66666b'),
  gold = rgb('c79f45'),
  door = rgb('54362a'),
  glass = rgb('3b444d'),
  frame = rgb('77766f');
const G = -6.5;
const slopeQuad = (out, slot, a, b, c, d, paint) => {
  // Roof face turned upwards whatever the order of its points.
  const up = (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]);
  if (up > 0) quad4(out, slot, a, b, c, d, paint);
  else quad4(out, slot, d, c, b, a, paint);
};
const turnOf = (p, q, r) =>
  Math.sign((q[0] - p[0]) * (r[1] - q[1]) - (q[1] - p[1]) * (r[0] - q[0]));

/** Sides of a closed outline with, for each end, how its corner turns: +1 outwards, -1 inwards. */
function sides(ring) {
  const r = outwardRing(ring),
    n = r.length;
  const area = r.reduce((s, p, i) => s + p[0] * r[(i + 1) % n][1] - r[(i + 1) % n][0] * p[1], 0);
  const at = (i) => turnOf(r[(i + n - 1) % n], r[i], r[(i + 1) % n]) * Math.sign(area);
  return r.map((a, i) => ({ a, b: r[(i + 1) % n], ca: at(i), cb: at((i + 1) % n) }));
}
/** Projecting band along the sides; `gap(side)` may return the stretch that stays free. */
function band(
  out,
  slot,
  ring,
  by,
  y0,
  y1,
  paint,
  { gap = () => null, under = shade, inside = 0 } = {},
) {
  for (const s of sides(ring)) {
    const g = gap(s);
    if (g === true) continue;
    const F = wallFace(s.a, s.b);
    const parts = g
      ? [
          [0, g[0], s.ca, 0],
          [g[1], F.length, 0, s.cb],
        ]
      : [[0, F.length, s.ca, s.cb]];
    if (g && by)
      for (const [u, k] of [
        [g[0], 1],
        [g[1], -1],
      ]) {
        const [e, f] = k > 0 ? [by, 0] : [0, by];
        quad4(out, slot, F.P(u, y0, e), F.P(u, y0, f), F.P(u, y1, f), F.P(u, y1, e), paint);
      }
    for (const [u0, u1, ka, kb] of parts) {
      const o0 = u0 - ka * by,
        o1 = u1 + kb * by,
        i0 = u0 + ka * inside,
        i1 = u1 - kb * inside;
      quad4(out, slot, F.P(o0, y0, by), F.P(o1, y0, by), F.P(o1, y1, by), F.P(o0, y1, by), paint);
      quad4(
        out,
        slot,
        F.P(o0, y1, by),
        F.P(o1, y1, by),
        F.P(i1, y1, -inside),
        F.P(i0, y1, -inside),
        paint,
      );
      if (by)
        quad4(out, slot, F.P(u0, y0, 0), F.P(u1, y0, 0), F.P(o1, y0, by), F.P(o0, y0, by), under);
      if (inside)
        quad4(
          out,
          slot,
          F.P(i1, y0, -inside),
          F.P(i0, y0, -inside),
          F.P(i0, y1, -inside),
          F.P(i1, y1, -inside),
          paint,
        );
    }
  }
}
/** Cornice climbing in a facade plane from (u0, y0) to (u1, y1), `h` thick and `d` deep. */
function rake(out, slot, F, [u0, y0], [u1, y1], h, d, paint) {
  quad4(out, slot, F.P(u0, y0, d), F.P(u1, y1, d), F.P(u1, y1 + h, d), F.P(u0, y0 + h, d), paint);
  quad4(
    out,
    slot,
    F.P(u0, y0 + h, d),
    F.P(u1, y1 + h, d),
    F.P(u1, y1 + h, 0),
    F.P(u0, y0 + h, 0),
    paint,
  );
  quad4(out, slot, F.P(u0, y0, 0), F.P(u1, y1, 0), F.P(u1, y1, d), F.P(u0, y0, d), shade);
}
/** Side faces of a recess cut to `ring`, from `front` back to `back`. */
function reveal(out, slot, F, ring, front, back, paint, from = 0) {
  for (let i = from; i < ring.length; i++) {
    const p = ring[i],
      q = ring[(i + 1) % ring.length];
    quad4(
      out,
      slot,
      F.P(p[0], p[1], front),
      F.P(q[0], q[1], front),
      F.P(q[0], q[1], back),
      F.P(p[0], p[1], back),
      paint,
    );
  }
}
const disc = (u, y, r, n) =>
  Array.from({ length: n }, (_, i) => [
    u + r * Math.cos((2 * Math.PI * i) / n),
    y + r * Math.sin((2 * Math.PI * i) / n),
  ]);

/** Rose window: glass with bars inside a carved ring. */
function rose(out, detail, F, u, y, r, R, d) {
  const n = tier(detail, 6, 8, 16);
  panel(out, 'glass', F, disc(u, y, r, n), [], glass, d + 0.06);
  if (detail < 2) {
    if (detail) panel(out, 'stone', F, disc(u, y, R, n), [disc(u, y, r, n)], relief, d + 0.06);
    return;
  }
  panel(out, 'stone', F, disc(u, y, R, n), [disc(u, y, r, n)], relief, d + 0.35);
  reveal(out, 'stone', F, disc(u, y, r, n), d + 0.35, d + 0.06, shade);
  reveal(out, 'stone', F, disc(u, y, R, n).reverse(), d + 0.35, d, stone);
  const m = (R + r) / 2;
  for (let i = 0; i < 16; i++) {
    const t = (Math.PI * 2 * i) / 16,
      q = (R - r) * 0.26;
    const at = (a) =>
      F.P(
        u + m * Math.cos(t) + q * Math.cos(t + a),
        y + m * Math.sin(t) + q * Math.sin(t + a),
        d + 0.39,
      );
    quad4(out, 'stone', at(0), at(Math.PI / 2), at(Math.PI), at(-Math.PI / 2), rgb('5c574f'));
  }
  const strip = (u0, u1, y0, y1, e) =>
    quad4(out, 'trim', F.P(u0, y0, e), F.P(u1, y0, e), F.P(u1, y1, e), F.P(u0, y1, e), frame);
  for (const s of [-0.22, 0.22]) {
    const h = r * Math.sqrt(1 - s * s);
    strip(u + s * r - 0.06, u + s * r + 0.06, y - h, y + h, d + 0.11);
    strip(u - h, u + h, y + s * r - 0.06, y + s * r + 0.06, d + 0.15);
  }
}

const BODY = [
  [-19.9, 30.4],
  [19.9, 30.4],
  [19.9, 26.6],
  [16.2, 26.6],
  [16.2, 19.5],
  [20.2, 19.5],
  [20.2, 14.9],
  [33.5, 14.9],
  [33.5, -15.3],
  [19.6, -15.3],
  [19.6, -22.4],
  [-19.6, -22.4],
  [-19.6, -15.3],
  [-33.5, -15.3],
  [-33.5, 14.9],
  [-20.2, 14.9],
  [-20.2, 19.5],
  [-16.2, 19.5],
  [-16.2, 26.6],
  [-19.9, 26.6],
];
const RIDGE = 32.7,
  FALL = 0.64;

function body(out, detail) {
  const lunette = {
      w: 4.9,
      y: 16.7,
      h: 3.2,
      head: 2.45,
      bars: [3, 1],
      far: true,
      n: tier(detail, 2, 4, 8),
    },
    pair = { w: 1.05, y: 2.8, h: 3.3, head: 'round', bars: [0, 1], n: detail === 2 ? 6 : 2 };
  for (const s of sides(BODY)) {
    const [a, b] = [s.a, s.b],
      len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (a[1] > 30 && b[1] > 30) continue;
    if (Math.abs(a[0]) > 33 && Math.abs(b[0]) > 33) {
      transeptEnd(out, detail, a, b);
      continue;
    }
    const list = [];
    if (!detail) {
      wall(out, 0, 'stone', a, b, G, 26.1, stone);
      continue;
    }
    if (len > 13 && len < 14) {
      // Transept flank: the lunette sits beside the corner chapel.
      const u = Math.abs(a[0]) > 33 ? 9 : len - 9;
      list.push({ ...lunette, u });
      if (detail) list.push({ ...pair, u: u - 0.95 }, { ...pair, u: u + 0.95 });
    }
    if (Math.abs(a[0]) === 16.2 && Math.abs(b[0]) === 16.2) list.push({ ...lunette, u: len / 2 });
    archWall(out, detail, 'stone', a, b, G, 26.1, stone, list, { recess: 0.5 });
  }
  const free = (s) => (s.a[1] > 30 && s.b[1] > 30 ? true : null);
  const ends = (s) =>
    free(s) ? true : Math.abs(s.a[0]) > 33 && Math.abs(s.b[0]) > 33 ? [4.9, 25.3] : null;
  if (detail) band(out, 'stone', BODY, 0.95, 22.7, 23.8, stone, { gap: ends });
  if (detail === 2) band(out, 'base', BODY, 0.22, G, 1.4, baseStone, { gap: free });

  if (detail) band(out, 'stone', BODY, 0, 25, 26.1, stone, { gap: ends, inside: 0.9 });
  cap(
    out,
    'roof',
    BODY.map(([x, z]) => [Math.abs(x) > 33 ? Math.sign(x) * 32.6 : x, z]),
    detail ? 25 : 25.8,
    roofGray,
  );
  // Gable roofs of nave, transepts and choir.
  const gable = (from, to, across) => {
    const P = (t, d) =>
      across ? [t, RIDGE - FALL * Math.abs(d), d - 0.2] : [d, RIDGE - FALL * Math.abs(d), t];
    for (const s of [1, -1])
      slopeQuad(out, 'roof', P(from, 0), P(to, 0), P(to, s * 12), P(from, s * 12), roofGray);
  };
  gable(10, 30.4, false);
  gable(-22.4, -10, false);
  gable(10, 32.7, true);
  gable(-32.7, -10, true);
  if (detail === 2) {
    // Roof lights.
    const light = (x, z) => {
      const y = RIDGE - FALL * 6;
      block(
        out,
        'roof',
        [x - 0.9, z - 0.9, x + 0.9, z + 0.9],
        y - 0.8,
        y + 1,
        mix(roofGray, glass, 0.4),
      );
    };
    for (const s of [1, -1]) {
      for (const z of [20.6, 24.6, 28.4]) light(s * 6, z);
      for (const x of [21.4, 25.4, 29.4]) for (const k of [1, -1]) light(k * x, s * 6 - 0.2);
    }
  }
}

function transeptEnd(out, detail, a, b) {
  const F = wallFace(a, b),
    c = F.length / 2,
    top = [
      [0, 26.1],
      [c - 10.8, 26.1],
      [c, 33],
      [c + 10.8, 26.1],
      [F.length, 26.1],
    ];
  const outline = [[0, G], [F.length, G], ...top.slice().reverse()];
  const n = tier(detail, 4, 6, 12);
  const arch = openingRing({ u: c, w: 18, y: 1.4, h: 24.1, head: 'round', n });
  panel(out, 'stone', F, outline, detail ? [arch] : [], stone);
  // Coping and the inner side of the gable.
  top.slice(1).forEach((q, i) => {
    const p = top[i];
    if (!detail) return;
    quad4(
      out,
      'stone',
      F.P(p[0], p[1], 0),
      F.P(q[0], q[1], 0),
      F.P(q[0], q[1], -0.9),
      F.P(p[0], p[1], -0.9),
      stone,
    );
    quad4(
      out,
      'stone',
      F.P(q[0], 25, -0.9),
      F.P(p[0], 25, -0.9),
      F.P(p[0], p[1], -0.9),
      F.P(q[0], q[1], -0.9),
      stone,
    );
  });
  if (detail)
    for (const s of [-1, 1]) {
      const lo = [c + s * 10.2, 22.7],
        hi = [c, 30];
      if (s < 0) rake(out, 'stone', F, lo, hi, 1.1, 0.95, stone);
      else rake(out, 'stone', F, hi, lo, 1.1, 0.95, stone);
    }
  if (!detail) {
    rose(out, 0, F, c, 16.9, 3.6, 5, 0.1);
    return;
  }
  const d = detail === 2 ? -0.7 : -0.02;
  if (detail === 2) reveal(out, 'stone', F, arch, 0, d, shade);
  const windows = [-5.6, 0, 5.6].map((k) => ({
    u: c + k,
    w: 1.5,
    y: 2.9,
    h: 3.4,
    head: 'round',
    n: detail === 2 ? 6 : 2,
  }));
  const rings = windows.map(openingRing);
  panel(out, 'stone', F, arch, detail === 2 ? rings : [], stone, detail === 2 ? d : 0);
  rings.forEach((ring) => {
    if (detail === 2) reveal(out, 'stone', F, ring, d, d - 0.4, stone);
    panel(out, 'glass', F, ring, [], glass, detail === 2 ? d - 0.4 : 0.06);
  });
  archivolt(
    out,
    'stone',
    F,
    { u: c, w: 18, y: 16.5, h: 9, head: 'round' },
    0.7,
    0.15,
    relief,
    detail === 2 ? 12 : 5,
  );
  rose(out, detail, F, c, 16.9, 2.95, 5.1, d);
  // Entablature on flat piers over the three windows.
  const box = (u0, u1, y0, y1, e, paint = stone) =>
    fbox(out, 'stone', F, u0, u1, y0, y1, d, d + e, paint, { bottom: true });
  if (detail === 2) {
    box(c - 8.2, c + 8.2, 7.9, 8.8, 0.55, relief);
    for (const k of [-7.9, -3.4, -2.2, 2.2, 3.4, 7.9])
      box(c + k - 0.35, c + k + 0.35, 1.6, 7.9, 0.3);
    archivolt(
      out,
      'stone',
      F,
      { u: c, w: 12.6, y: 16.9, h: 6.3, head: 'round' },
      0.5,
      d + 0.18,
      relief,
      10,
      d,
    );
    for (const s of [-1, 1]) {
      // Side doors under the piers and the carved shields over them.
      const u = c + s * 11.6;
      quad4(
        out,
        'trim',
        F.P(u - 0.95, -0.3, 0.27),
        F.P(u + 0.95, -0.3, 0.27),
        F.P(u + 0.95, 3.6, 0.27),
        F.P(u - 0.95, 3.6, 0.27),
        door,
      );
      fbox(out, 'stone', F, u - 1.4, u + 1.4, 3.7, 4.6, 0, 0.55, relief, { bottom: true });
      fbox(out, 'stone', F, u - 0.9, u + 0.9, 17.6, 21, 0, 0.45, relief, { bottom: true });
      fbox(out, 'stone', F, u - 0.4, u + 0.4, 15.4, 17.6, 0, 0.35, relief, { bottom: true });
    }
  }
}

/** Entrance front: gabled block with a deep arched niche, portal, rose and steps. */
function front(out, detail) {
  const X = 15.9,
    Z = 41.8,
    back = 30.4,
    ZN = 37.6,
    floor = 2.4;
  const F = wallFace([-X, Z], [X, Z]),
    n = tier(detail, 4, 6, 16);
  const profile = [
    [-X, 28.6],
    [-10.8, 28.6],
    [-1, 35.2],
    [1, 35.2],
    [10.8, 28.6],
    [X, 28.6],
  ];
  const arch = openingRing({ u: X, w: 14.2, y: floor, h: 20.9, head: 'round', n });
  panel(
    out,
    'stone',
    F,
    [[0, G], [2 * X, G], ...profile.map(([x, y]) => [x + X, y]).reverse()],
    [arch],
    stone,
  );
  profile.slice(1).forEach((q, i) => {
    const p = profile[i],
      t = -1.7;
    quad4(
      out,
      'stone',
      F.P(p[0] + X, p[1], 0),
      F.P(q[0] + X, q[1], 0),
      F.P(q[0] + X, q[1], t),
      F.P(p[0] + X, p[1], t),
      stone,
    );
    quad4(
      out,
      'stone',
      F.P(q[0] + X, 26.5, t),
      F.P(p[0] + X, 26.5, t),
      F.P(p[0] + X, p[1], t),
      F.P(q[0] + X, q[1], t),
      stone,
    );
  });
  // The niche itself.
  reveal(out, 'stone', F, arch, 0, ZN - Z, mix(stone, shade, 0.5));
  panel(out, 'stone', F, arch, [], mix(stone, shade, 0.25), ZN - Z);
  archivolt(
    out,
    'stone',
    F,
    { u: X, w: 14.2, y: 16.2, h: 7.1, head: 'round' },
    1.7,
    0.22,
    relief,
    tier(detail, 4, 6, 14),
  );
  rose(out, detail, F, X, 17.6, 2.8, 4.7, ZN - Z);
  // Sides of the block, its roof and the step down to the nave.
  for (const s of [-1, 1]) {
    const [p, q] =
      s < 0
        ? [
            [-X, back],
            [-X, Z],
          ]
        : [
            [X, Z],
            [X, back],
          ];
    wall(out, 0, 'stone', p, q, G, 28.6, stone);
    const i = s * (X - 1.1);
    quad4(
      out,
      'stone',
      ...(s < 0
        ? [
            [i, 28.6, 40.1],
            [i, 28.6, 38.6],
            [-X, 28.6, 38.6],
            [-X, 28.6, 40.1],
          ]
        : [
            [X, 28.6, 40.1],
            [X, 28.6, 38.6],
            [i, 28.6, 38.6],
            [i, 28.6, 40.1],
          ]),
      stone,
    );
    const [e, f] =
      s < 0
        ? [
            [i, 40.1],
            [i, 38.6],
          ]
        : [
            [i, 38.6],
            [i, 40.1],
          ];
    wall(out, 0, 'stone', e, f, 27, 28.6, stone);
    slopeQuad(
      out,
      'roof',
      [0, 35.2, back],
      [0, 35.2, 40.4],
      [s * 12.3, 27, 40.4],
      [s * 12.3, 27, back],
      roofGray,
    );
    slopeQuad(
      out,
      'roof',
      [s * 12.3, 27, back],
      [s * 12.3, 27, 40.4],
      [s * X, 27, 40.4],
      [s * X, 27, back],
      roofGray,
    );
  }
  const B = wallFace([X, back], [-X, back]);
  panel(
    out,
    'stone',
    B,
    [
      [0, 24],
      [2 * X, 24],
      [2 * X, 27],
      [X + 12.3, 27],
      [X, 35.2],
      [X - 12.3, 27],
      [0, 27],
    ],
    [],
    stone,
  );
  // Cornice: level over the corners, climbing over the arch, and round the sides.
  const ring = [
    [-X, 38.6],
    [X, 38.6],
    [X, Z],
    [-X, Z],
  ];
  const by = 1.2;
  band(out, 'stone', ring, by, 24.4, 25.5, stone, {
    gap: (s) =>
      s.a[1] < 39 && s.b[1] < 39 ? true : s.a[1] > 41 && s.b[1] > 41 ? [X - 10.3, X + 10.3] : null,
  });
  rake(out, 'stone', F, [X - 10.3, 24.4], [X, 32.2], 1.1, by, stone);
  rake(out, 'stone', F, [X, 32.2], [X + 10.3, 24.4], 1.1, by, stone);
  if (!detail) return;
  band(out, 'base', ring, 0.22, G, floor - 0.05, baseStone, {
    gap: (s) =>
      s.a[1] < 39 && s.b[1] < 39 ? true : s.a[1] > 41 && s.b[1] > 41 ? [X - 8.8, X + 8.8] : null,
  });
  // Stone cross on the gable.
  const cross = (x0, x1, y0, y1, z0 = 40.6, z1 = 41.4) =>
    block(out, 'stone', [x0, z0, x1, z1], y0, y1, stone, { bottom: y0 > 37 });
  cross(-1.1, 1.1, 34.8, 36.3, 40.2, 41.7);
  cross(-0.35, 0.35, 36.3, 39.4);
  cross(-1, 1, 37.7, 38.4, 40.65, 41.35);
  // Portal with three doors between paired columns.
  const D = ZN - Z;
  const box = (u0, u1, y0, y1, e, paint = stone, slot = 'stone') =>
    fbox(out, slot, F, X + u0, X + u1, y0, y1, D, D + e, paint, { bottom: true });
  for (const [u, w, h] of [
    [-4.6, 1.5, 3.3],
    [0, 2.3, 5.1],
    [4.6, 1.5, 3.3],
  ]) {
    const o = { u: X + u, w, y: floor, h, head: u ? undefined : 'round', n: 8 };
    panel(out, 'trim', F, openingRing(o), [], door, D + 0.12);
    if (detail === 2 && !u) archivolt(out, 'stone', F, o, 0.4, D + 0.3, relief, 6, D);
  }
  box(-7.05, 7.05, 9.1, 10.1, 1.3, relief);
  if (detail === 2) {
    for (const u of [-6.5, -2.95, -2, 2, 2.95, 6.5])
      lathe(
        out,
        'stone',
        [u, ZN + 0.75],
        [
          [floor, 0.42, 0.42],
          [2.8, 0.36, 0.36],
          [8.5, 0.3, 0.3],
          [9.1, 0.45, 0.45],
        ],
        6,
        stone,
        { capTop: false },
      );
    // Sculpture over the doors and in the spandrels, drawn as stepped reliefs.
    box(-3.6, 3.6, 10.1, 11.2, 0.9, relief);
    box(-2, 2, 11.2, 12.7, 0.75, relief);
    box(-0.7, 0.7, 11.4, 13.1, 0.95, stone);
    for (const s of [-1, 1]) {
      const box2 = (u, w, y0, y1, e) =>
        fbox(out, 'stone', F, X + s * u - w / 2, X + s * u + w / 2, y0, y1, 0, e, relief, {
          bottom: true,
        });
      box2(12.4, 2.6, 21.6, 22.4, 0.5);
      box2(12.4, 1.5, 17, 21.6, 0.55);
      box2(12.4, 0.9, 15, 17, 0.4);
    }
    // Carved field between the arch and the climbing cornice.
    const field = [
      [X + 9.6, 23.4],
      [X, 30.7],
      [X - 9.6, 23.4],
    ];
    for (let i = 8; i >= 0; i--) {
      const t = Math.PI * (0.17 + (0.66 * i) / 8);
      field.push([X + 8.95 * Math.cos(t), 16.2 + 8.95 * Math.sin(t)]);
    }
    panel(out, 'stone', F, field, [], relief, 0.12);
  }
  steps(out, detail, floor, Z);
}

function steps(out, detail, floor, Z) {
  const w = 11.6,
    z1 = 48.4,
    low = -1.1;
  const n = detail === 2 ? 9 : detail ? 3 : 1;
  for (let i = 0; i < n; i++) {
    const y = low + ((i + 1) * (floor - low)) / n - 0.02,
      [zf, zb] = [z1 - (i * (z1 - Z)) / n, z1 - ((i + 1) * (z1 - Z)) / n];
    quad4(
      out,
      'base',
      [-w, i ? y - (floor - low) / n : G, zf],
      [w, i ? y - (floor - low) / n : G, zf],
      [w, y, zf],
      [-w, y, zf],
      baseStone,
    );
    quad4(
      out,
      'base',
      [-w, y, zf],
      [w, y, zf],
      [w, y, i === n - 1 ? Z : zb],
      [-w, y, i === n - 1 ? Z : zb],
      baseStone,
    );
  }
  for (const s of [-1, 1]) {
    const [a, b] = s < 0 ? [-w - 3, -w] : [w, w + 3];
    if (!detail) continue;
    block(out, 'base', [a, Z + 0.25, b, 47.6], G, 1.7, baseStone);
    block(out, 'base', [a + 0.3, 43.4, b - 0.3, 46.6], 1.7, 2.8, stone);
    block(out, 'base', s < 0 ? [-20, 38.9, a, 47] : [b, 38.9, 20, 47], G, 0.6, baseStone);
  }
}

/** One of the two bell towers. */
function tower(out, detail, s) {
  const cx = s * 18.3,
    cz = 34.3;
  const [x0, x1] = s < 0 ? [-22.4, -15.9] : [15.9, 22.4],
    [z0, z1] = [30.4, 38.6];
  const slit = { w: 0.62, y: 12.4, h: 7.7, bars: [0, 5] },
    low = { w: 1.05, y: 3.9, h: 3.1, head: 'round', bars: [0, 1], n: detail === 2 ? 6 : 2 };
  const add = (a, b, u) => {
    if (!detail) {
      wall(out, 0, 'stone', a, b, G, 25.5, stone);
      return;
    }
    const F = archWall(
      out,
      detail,
      'stone',
      a,
      b,
      G,
      25.5,
      stone,
      [
        { ...slit, u },
        { ...low, u },
      ],
      { recess: 0.4 },
    );
    if (detail < 2) return;
    for (const [p, q] of [
      [u - 2, u - 1.6],
      [u + 1.6, u + 2],
    ])
      fbox(out, 'stone', F, p, q, 10.4, 23, 0, 0.14, stone, { bottom: true });
    fbox(out, 'stone', F, u - 2, u + 2, 23, 23.4, 0, 0.14, stone, { bottom: true });
    fbox(out, 'stone', F, u - 1.2, u + 1.2, 10.6, 11.6, 0, 0.12, relief, { bottom: true });
    archivolt(out, 'stone', F, { ...low, u }, 0.35, 0.16, relief, 6);
  };
  add([x0, z1], [x1, z1], s > 0 ? 3.3 : 3.2);
  if (s > 0) add([x1, z1], [x1, z0], 4.1);
  else add([x0, z0], [x0, z1], 4.1);
  wall(out, 0, 'stone', [x1, z0], [x0, z0], G, 25.5, stone);
  const ring = rect(x0, z0, x1, z1);
  const inner = (e) => (Math.abs(e.a[0]) < 16 && Math.abs(e.b[0]) < 16 ? true : null);
  // Where the tower meets the front block the bands end at its wall.
  const trimmed = s < 0 ? rect(x0, z0, x1 - 1, z1) : rect(x0 + 1, z0, x1, z1);
  if (detail)
    band(out, 'stone', trimmed, 0.95, 24.4, 25.5, stone, {
      gap: (e) => (Math.abs(e.a[0]) < 17 && Math.abs(e.b[0]) < 17 ? true : null),
    });
  if (detail === 2) {
    band(out, 'base', ring, 0.24, G, 1.35, baseStone, { gap: inner });
    band(out, 'stone', ring, 0.25, 8.9, 9.5, stone, { gap: inner });
  }
  cap(out, 'stone', ring, 25.5, stone);
  // Plinth, balustrade stage and belfry.
  const h = 3.1,
    shaft = rect(cx - h, cz - h, cx + h, cz + h);
  const P = 3.3;
  block(out, 'stone', [cx - P, cz - P, cx + P, cz + P], 25.5, 32.6, stone);
  if (detail === 2)
    band(out, 'stone', rect(cx - P, cz - P, cx + P, cz + P), 0.25, 30.2, 30.5, stone);
  if (detail === 2)
    band(out, 'stone', rect(cx - P, cz - P, cx + P, cz + P), 0.25, 32.2, 32.6, stone);
  for (const e of sides(shaft)) {
    const F = archWall(out, detail, 'stone', e.a, e.b, 32.6, 39.8, stone, [
      {
        u: h,
        w: 2.2,
        y: 32.6,
        h: 5,
        head: 'round',
        tint: rgb('2b2a28'),
        recess: 0.9,
        far: true,
        n: tier(detail, 2, 3, 8),
      },
    ]);
    if (detail === 2) {
      archivolt(
        out,
        'stone',
        F,
        { u: h, w: 2.2, y: 32.8, h: 4.8, head: 'round' },
        0.4,
        0.14,
        relief,
        6,
      );
      const Q = wallFace(...rectSide(shaft, e, P - h));
      for (let k = 0; k < 6; k++) {
        const u = P - 1.15 + k * 0.42;
        quad4(
          out,
          'stone',
          Q.P(u, 30.6, 0.05),
          Q.P(u + 0.2, 30.6, 0.05),
          Q.P(u + 0.2, 32.1, 0.05),
          Q.P(u, 32.1, 0.05),
          shade,
        );
      }
      for (const k of [-1, 1])
        quad4(
          out,
          'stone',
          Q.P(P + k * 2.4 - 0.55, 30.6, 0.12),
          Q.P(P + k * 2.4 + 0.55, 30.6, 0.12),
          Q.P(P + k * 2.4 + 0.55, 32.15, 0.12),
          Q.P(P + k * 2.4 - 0.55, 32.15, 0.12),
          relief,
        );
    }
    if (detail === 2) {
      // Bent cornice: a flat arch over the middle of each side.
      const m = 6,
        w = 2.05,
        y0 = 40,
        rise = 1.9;
      const arc = (e2) =>
        Array.from({ length: m + 1 }, (_, i) => {
          const t = (Math.PI * i) / m;
          return [h + (w + e2) * Math.cos(t), y0 + (rise + e2) * Math.sin(t)];
        });
      const [lo, hi] = [arc(0), arc(0.9)];
      panel(out, 'stone', F, [[h - w, y0 - 0.3], [h + w, y0 - 0.3], ...lo], [], relief, 0.05);
      for (let i = 0; i < m; i++) {
        quad4(
          out,
          'stone',
          F.P(...lo[i], 0.7),
          F.P(...hi[i], 0.7),
          F.P(...hi[i + 1], 0.7),
          F.P(...lo[i + 1], 0.7),
          stone,
        );
        quad4(
          out,
          'stone',
          F.P(...hi[i], 0.7),
          F.P(...hi[i], -0.6),
          F.P(...hi[i + 1], -0.6),
          F.P(...hi[i + 1], 0.7),
          stone,
        );
        quad4(
          out,
          'stone',
          F.P(...lo[i + 1], 0.7),
          F.P(...lo[i + 1], 0),
          F.P(...lo[i], 0),
          F.P(...lo[i], 0.7),
          shade,
        );
      }
    }
  }
  if (detail)
    band(
      out,
      'stone',
      shaft,
      0.6,
      39.6,
      41,
      stone,
      detail === 2 ? { gap: (e) => (e ? [1.05, 5.15] : null) } : {},
    );
  cap(out, 'stone', shaft, 41, stone);
  block(out, 'stone', [cx - 2.75, cz - 2.75, cx + 2.75, cz + 2.75], 41, 43.2, stone);
  // Copper cap: sweeping foot, square body, small dome and ball.
  const q = Math.SQRT2;
  lathe(
    out,
    'copper',
    [cx, cz],
    [
      [43.2, 3.2 * q, 3.2 * q],
      [43.7, 3.1 * q, 3.1 * q],
      [44.4, 2.2 * q, 2.2 * q],
      [45.4, 1.8 * q, 1.8 * q],
      [47, 1.85 * q, 1.85 * q],
      [47.5, 2.3 * q, 2.3 * q],
      [48, 2.2 * q, 2.2 * q],
    ].filter((_, i) => detail || [0, 2, 6].includes(i)),
    4,
    copper,
    { rotation: Math.PI / 4, capBottom: true },
  );
  if (!detail) {
    lathe(
      out,
      'copper',
      [cx, cz],
      [
        [48, 1.6, 1.6],
        [49.8, 0.9, 0.9],
        [52, 0, 0],
      ],
      4,
      copper,
      { capTop: false },
    );
    return;
  }
  lathe(
    out,
    'copper',
    [cx, cz],
    [
      [48, 1.6, 1.6],
      [49, 1.45, 1.45],
      [49.8, 0.9, 0.9],
      [50.1, 0.35, 0.35],
      [50.8, 0.3, 0.3],
    ],
    detail === 2 ? 10 : 6,
    copper,
    { capTop: false },
  );
  sphere(
    out,
    'copper',
    [cx, 51.45, cz],
    [0.6, 0.6, 0.6],
    copper,
    detail === 2 ? 8 : 5,
    detail === 2 ? 5 : 3,
  );
}
/** The side of a square, moved out by `d`. */
const rectSide = (ring, e, d) => {
  const F = wallFace(e.a, e.b);
  const a = F.P(-d, 0, d),
    b = F.P(F.length + d, 0, d);
  return [
    [a[0], a[2]],
    [b[0], b[2]],
  ];
};

/** Domed round chapel in a corner of the cross. */
function chapel(out, detail, x, z, r, tall) {
  const n = tier(detail, 5, 8, 16),
    away = Math.atan2(Math.sign(z), Math.sign(x)),
    turned = { rotation: away + Math.PI / n },
    flat = Math.cos(Math.PI / n);
  const [cornice, attic, crown, tip] = tall ? [10.3, 13.5, 16.4, 22.4] : [9.8, 12.6, 15.6, 21.2];
  if (!detail) {
    lathe(
      out,
      'stone',
      [x, z],
      [
        [G, r + 0.3, r + 0.3],
        [attic, r, r],
      ],
      n,
      stone,
      { capTop: false },
    );
    lathe(
      out,
      'copper',
      [x, z],
      [
        [attic, r, r],
        [crown, 1.2, 1.2],
        [tip, 0, 0],
      ],
      n,
      copper,
      { capTop: false },
    );
    return;
  }
  lathe(
    out,
    'base',
    [x, z],
    [
      [G, r + 0.5, r + 0.5],
      [1.2, r + 0.5, r + 0.5],
    ],
    n,
    baseStone,
    turned,
  );
  lathe(
    out,
    'stone',
    [x, z],
    [
      [1.2, r, r],
      [cornice - 1, r, r],
      [cornice - 1, r + 0.55, r + 0.55],
      [cornice, r + 0.65, r + 0.65],
    ],
    n,
    stone,
    turned,
  );
  lathe(
    out,
    'stone',
    [x, z],
    [
      [cornice, r - 0.35, r - 0.35],
      [attic - 0.4, r - 0.35, r - 0.35],
      [attic - 0.3, r - 0.1, r - 0.1],
      [attic, r - 0.1, r - 0.1],
    ],
    n,
    stone,
    turned,
  );
  lathe(
    out,
    'copper',
    [x, z],
    [
      [attic, r - 0.5, r - 0.5],
      [attic + 1.3, r * 0.76, r * 0.76],
      [attic + 2.3, r * 0.48, r * 0.48],
      [crown, r * 0.22, r * 0.22],
    ],
    n,
    copper,
    turned,
  );
  const cupola = [
    [crown, 1, 1],
    [crown + 0.5, 0.75, 0.75],
    [crown + 0.5, 0.5, 0.5],
    [tip - 2.8, 0.5, 0.5],
    [tip - 2.8, 0.95, 0.95],
    [tip - 2.4, 0.95, 0.95],
    [tip - 1.2, 0.3, 0.3],
    [tip, 0, 0],
  ];
  lathe(
    out,
    'copper',
    [x, z],
    detail === 2 ? cupola : cupola.filter((_, i) => [0, 3, 5, 7].includes(i)),
    detail === 2 ? 6 : 4,
    copper,
    { capTop: false },
  );
  const m = tall ? 5 : 3;
  for (let i = 0; i < m; i++) {
    const t = away + ((i - (m - 1) / 2) * Math.PI) / 4;
    const at = (q, k) => [
      x + q * Math.cos(t) - k * Math.sin(t),
      z + q * Math.sin(t) + k * Math.cos(t),
    ];
    const face = (q, w) => wallFace(at(q, w), at(q, -w));
    const A = face(r * flat + 0.02, 0.6),
      O = face((r - 0.35) * flat + 0.02, 0.6);
    panel(
      out,
      'glass',
      A,
      openingRing({ u: 0.6, w: 1.1, y: 3.6, h: 3.4, head: 'round', n: detail === 2 ? 6 : 2 }),
      [],
      glass,
      0.04,
    );
    if (detail === 2) panel(out, 'glass', O, disc(0.6, attic - 1.7, 0.5, 8), [], glass, 0.04);
    if (detail < 2) continue;
    archivolt(
      out,
      'stone',
      A,
      { u: 0.6, w: 1.1, y: 3.6, h: 3.4, head: 'round' },
      0.25,
      0.16,
      relief,
      5,
    );
    panel(
      out,
      'stone',
      O,
      disc(0.6, attic - 1.7, 0.8, 8),
      [disc(0.6, attic - 1.7, 0.5, 8)],
      relief,
      0.07,
    );
    for (const k of [-1, 1]) {
      if (k < 0 && i) continue;
      const c = t + (k * Math.PI) / 8;
      lathe(
        out,
        'stone',
        [x + (r + 0.12) * Math.cos(c), z + (r + 0.12) * Math.sin(c)],
        [
          [1.2, 0.44, 0.44],
          [cornice - 1, 0.38, 0.38],
        ],
        5,
        stone,
        { capTop: false },
      );
    }
  }
}

/** Choir apse, the lower ring with its chapels, and the sacristy behind. */
function choir(out, detail) {
  const Z = -22.4;
  const half = (r, n) =>
    Array.from({ length: n + 1 }, (_, i) => [
      r * Math.cos((Math.PI * i) / n),
      Z - r * Math.sin((Math.PI * i) / n),
    ]);
  const parts = tier(detail, 5, 5, 15);
  const round = (slot, r0, y0, r1, y1, paint, n = parts) => {
    const [p, q] = [half(r0, n), half(r1, n)];
    for (let i = 0; i < n; i++)
      quad4(
        out,
        slot,
        [p[i][0], y0, p[i][1]],
        [p[i + 1][0], y0, p[i + 1][1]],
        [q[i + 1][0], y1, q[i + 1][1]],
        [q[i][0], y1, q[i][1]],
        paint,
      );
  };
  round('stone', 10.5, 16.7, 10.5, detail ? 22.8 : 26, stone);
  if (detail) {
    round('stone', 10.5, 22.8, 11.4, 22.8, shade);
    round('stone', 11.4, 22.8, 11.4, 23.9, stone);
    round('stone', 11.4, 23.9, 10.5, 23.9, stone);
    round('stone', 10.5, 23.9, 10.5, 26, stone);
  }
  round('roof', 10.5, 26, 0.02, RIDGE - 0.02, roofGray);
  round('stone', 16.2, G, 16.2, 16.7, stone);
  round('roof', 16.2, 16.7, 10.4, 16.7, roofGray);
  if (detail) {
    for (let i = 0; i < 5; i++) {
      const t = (Math.PI * (i + 0.5)) / 5,
        q = 10.5 * Math.cos(Math.PI / 2 / parts),
        at = (k) => [q * Math.cos(t) + k * Math.sin(t), Z - q * Math.sin(t) + k * Math.cos(t)];
      const F = wallFace(at(1), at(-1));
      const o = { u: 1, w: 1.4, y: 17.9, h: 3.4, head: 'round', n: detail === 2 ? 6 : 2 };
      panel(out, 'glass', F, openingRing(o), [], glass, 0.06);
      if (detail === 2) archivolt(out, 'stone', F, o, 0.3, 0.2, relief, 6);
    }
  }
  if (!detail) {
    round('stone', 19.4, G, 19.4, 12.6, stone);
    round('stone', 19.4, 12.6, 16, 14.4, stone);
  }
  for (const s of detail ? [-1, 1] : [])
    for (const deg of [27.5, 52.5, 77.5]) {
      const t = (deg * Math.PI) / 180,
        [x, z] = [s * 15.9 * Math.sin(t), Z - 15.9 * Math.cos(t)],
        n = tier(detail, 4, 6, 12);
      const wallTop = [
        [12, 4.05, 4.05],
        [12.6, 4.45, 4.45],
      ];
      lathe(
        out,
        'stone',
        [x, z],
        [[G, 4.05, 4.05], ...(detail === 2 ? wallTop : [[12.6, 4.2, 4.2]]), [14.8, 0.8, 0.8]],
        n,
        stone,
        { rotation: Math.atan2(z - Z, x) + Math.PI / n },
      );
      if (!detail) continue;
      for (const k of [-1, 0, 1]) {
        const a = Math.atan2(z - Z, x) + (k * Math.PI) / (detail === 2 ? 6 : 3),
          q = (detail === 2 ? 4.05 : 4.15) * Math.cos(Math.PI / n),
          at = (w) => [
            x + q * Math.cos(a) - w * Math.sin(a),
            z + q * Math.sin(a) + w * Math.cos(a),
          ];
        panel(
          out,
          'glass',
          wallFace(at(0.6), at(-0.6)),
          openingRing({ u: 0.6, w: 1.1, y: 5.4, h: 4, head: 'round', n: detail === 2 ? 6 : 2 }),
          [],
          glass,
          0.06,
        );
      }
    }
  // Sacristy with its small dome.
  block(out, 'stone', [-4, -48.8, 4, -37], G, 10.7, stone, { roof: 'roof', roofPaint: roofGray });
  const w = { w: 1.3, y: 4.4, h: 4.2, head: 'round', bars: [0, 1], n: detail === 2 ? 6 : 2 };
  const [x1, z0, z1] = [7.6, -57.2, -48.8];
  for (const e of sides(rect(-x1, z0, x1, z1))) {
    const len = Math.hypot(e.b[0] - e.a[0], e.b[1] - e.a[1]);
    archWall(
      out,
      detail,
      'stone',
      e.a,
      e.b,
      G,
      12.9,
      stone,
      detail && len < 9 ? bays(3, 0.6, len - 0.6, w) : [],
      { recess: 0.35 },
    );
  }
  cap(out, 'roof', rect(-x1, z0, x1, z1), 12.9, roofGray);
  if (detail) band(out, 'stone', rect(-x1, z0, x1, z1), 0.5, 11.4, 12.1, stone);
  const arcs = tier(detail, 2, 4, 8);
  const rear = [
    [4.1, -57.2],
    [4.1, -60.4],
    ...Array.from({ length: arcs + 1 }, (_, i) => [
      4.1 * Math.cos((Math.PI * i) / arcs),
      -60.4 - 4.1 * Math.sin((Math.PI * i) / arcs),
    ]).slice(1, -1),
    [-4.1, -60.4],
    [-4.1, -57.2],
  ];
  prism(out, 'stone', rear, G, 10.7, stone, { roof: 'roof', roofPaint: roofGray });
  const n = tier(detail, 6, 8, 14);
  lathe(
    out,
    'stone',
    [0, -53],
    detail
      ? [
          [12.9, 5.7, 5.7],
          [15.9, 5.7, 5.7],
          [15.9, 6.1, 6.1],
          [16.5, 6.1, 6.1],
        ]
      : [
          [12.9, 5.8, 5.8],
          [16.5, 5.8, 5.8],
        ],
    n,
    stone,
    { rotation: Math.PI / 8 },
  );
  lathe(
    out,
    'copper',
    [0, -53],
    [
      [16.5, 5.6, 5.6],
      [18.2, 4, 4],
      [19.5, 2, 2],
      [20.2, 0.6, 0.6],
      [22, 0.25, 0.25],
    ].filter((_, i) => detail || i % 2 === 0),
    n,
    copper,
    { rotation: Math.PI / 8 },
  );
}

/** Drum, great dome, eight corner turrets and the lantern. */
function dome(out, detail) {
  const R = 16,
    rad = Math.PI / 180;
  const at = (r, deg, k = 0) => [
    r * Math.cos(deg * rad) - k * Math.sin(deg * rad),
    r * Math.sin(deg * rad) + k * Math.cos(deg * rad),
  ];
  const n = tier(detail, 8, 14, 28);
  const ring = (slot, layers, paint) =>
    lathe(out, slot, [0, 0], layers, n, paint, { capTop: false, rotation: Math.PI / n });
  if (detail === 2) {
    // Eight bays of three arched windows each, on flat facets.
    for (let i = 0; i < 8; i++)
      for (let j = -1; j <= 1; j++) {
        const mid = i * 45 + j * 10.1,
          a = at(R / Math.cos(5.05 * rad), mid + 5.05),
          b = at(R / Math.cos(5.05 * rad), mid - 5.05),
          len = Math.hypot(b[0] - a[0], b[1] - a[1]);
        const o = { u: len / 2, w: 1.35, y: 38.4, h: 4.6, head: 'round', bars: [0, 3], n: 6 };
        const F = archWall(out, detail, 'stone', a, b, 24.6, 46.4, stone, [o], { recess: 0.55 });
        const rim = (w) => openingRing({ ...o, w: o.w + 2 * w, h: o.h + w });
        panel(out, 'stone', F, rim(0.42), [rim(0)], relief, 0.1);
      }
    ring(
      'stone',
      [
        [35.3, R + 0.1, R + 0.1],
        [35.6, R + 0.45, R + 0.45],
        [36.2, R + 0.1, R + 0.1],
      ],
      stone,
    );
    ring(
      'stone',
      [
        [46.2, R - 0.2, R - 0.2],
        [46.3, R + 1.3, R + 1.3],
        [47, R + 1.6, R + 1.6],
        [47, 15.8, 15.8],
        [49.4, 15.8, 15.8],
        [49.4, 15.3, 15.3],
        [48.2, 15.3, 15.3],
        [48.2, 14.5, 14.5],
      ],
      stone,
    );
  } else {
    ring(
      'stone',
      detail
        ? [
            [24.6, R, R],
            [46.4, R, R],
            [46.4, R + 1.5, R + 1.5],
            [47, R + 1.5, R + 1.5],
            [47, 15.8, 15.8],
            [49.4, 15.8, 15.8],
            [49, 14.5, 14.5],
          ]
        : [
            [24.6, R, R],
            [46.4, R, R],
            [47, R + 1.5, R + 1.5],
            [47.1, 15.5, 15.5],
            [49.4, 15, 15],
          ],
      stone,
    );
    for (let i = 0; i < 8; i++)
      for (const j of detail ? [-1, 0, 1] : [0]) {
        const F = wallFace(
          at(R + 0.1, i * 45 + j * 9.6, 0.68),
          at(R + 0.1, i * 45 + j * 9.6, -0.68),
        );
        if (detail)
          panel(
            out,
            'glass',
            F,
            openingRing({ u: 0.68, w: 1.35, y: 38.4, h: 4.6, head: 'round', n: 2 }),
            [],
            glass,
            0.1,
          );
        else
          quad4(
            out,
            'stone',
            F.P(-3, 38.4, 0.15),
            F.P(4.4, 38.4, 0.15),
            F.P(4.4, 43, 0.15),
            F.P(-3, 43, 0.15),
            mix(stone, glass, 0.4),
          );
      }
  }
  for (let i = 0; i < 8; i++) {
    const deg = 22.5 + i * 45;
    const box = (slot, r0, r1, w, y0, y1, paint, options) =>
      prism(
        out,
        slot,
        [at(r0, deg, -w), at(r1, deg, -w), at(r1, deg, w), at(r0, deg, w)],
        y0,
        y1,
        paint,
        options,
      );
    // Buttress, with its inner side inside the drum left out.
    const pier = (r1, w, y0, y1, options) => {
      const q = [at(13.5, deg, w), at(r1, deg, w), at(r1, deg, -w), at(13.5, deg, -w)];
      for (let e = 0; e < 3; e++) wall(out, 0, 'stone', q[e], q[e + 1], y0, y1, stone);
      if (options.top) cap(out, 'stone', q, y1, stone);
      if (options.bottom) cap(out, 'stone', q, y0, shade, { down: true });
    };
    if (!detail) {
      pier(17.8, 2.2, 24.6, 47, { top: true });
      pier(17.7, 1.4, 47, 55.9, {});
      lathe(
        out,
        'stone',
        at(16.3, deg),
        [
          [55.9, 1.7, 1.7],
          [60.5, 0, 0],
        ],
        4,
        stone,
        { capTop: false, rotation: deg * rad + Math.PI / 4 },
      );
      continue;
    }
    pier(17.9, 2.35, 24.6, 35.4, { top: true });
    pier(17.6, 2.1, 35.4, 46.2, {});
    pier(18.7, 2.8, 46.2, 47.05, { top: true, bottom: true });

    pier(17.9, 1.75, 47.05, 49.2, { top: true });
    if (detail === 2) {
      // Open turret: four piers, an entablature, a bell-shaped cap and finial.
      box('stone', 14.9, 17.7, 1.35, 49.2, 51.4, stone);
      for (const [q, k] of [
        [15.25, -1],
        [15.25, 1],
        [17.25, -1],
        [17.25, 1],
      ])
        prism(
          out,
          'stone',
          [
            at(q - 0.3, deg, k - 0.3),
            at(q + 0.3, deg, k - 0.3),
            at(q + 0.3, deg, k + 0.3),
            at(q - 0.3, deg, k + 0.3),
          ],
          51.4,
          55,
          stone,
          { top: false },
        );
      box('stone', 14.7, 17.8, 1.55, 55, 55.9, stone, { bottom: true });
      lathe(
        out,
        'stone',
        at(16.3, deg),
        [
          [55.9, 1.35, 1.35],
          [56.5, 1.2, 1.2],
          [57.3, 0.6, 0.6],
          [58.4, 0.35, 0.35],
          [59.3, 0.45, 0.45],
          [60.5, 0, 0],
        ],
        6,
        stone,
        { capTop: false },
      );
    } else {
      box('stone', 15, 17.6, 1.3, 49.2, 55.9, mix(stone, shade, 0.3), { top: false });
      lathe(
        out,
        'stone',
        at(16.3, deg),
        [
          [55.9, 1.6, 1.6],
          [57.3, 0.6, 0.6],
          [60.5, 0, 0],
        ],
        4,
        stone,
        { capTop: false },
      );
    }
  }
  if (detail === 2) {
    // Balustrade: posts with finials, and dark gaps between the balusters.
    for (let i = 0; i < 8; i++) {
      for (const j of [-5, 5])
        lathe(
          out,
          'stone',
          at(15.62, i * 45 + j),
          [
            [47, 0.38, 0.38],
            [50.1, 0.42, 0.42],
            [51.6, 0, 0],
          ],
          4,
          stone,
          { capTop: false },
        );
      for (const j of [-10, 0, 10])
        for (let k = -1; k <= 1; k++) {
          const F = wallFace(
            at(15.86, i * 45 + j + k * 2.4, 0.24),
            at(15.86, i * 45 + j + k * 2.4, -0.24),
          );
          quad4(
            out,
            'stone',
            F.P(0, 47.8, 0.04),
            F.P(0.48, 47.8, 0.04),
            F.P(0.48, 49, 0.04),
            F.P(0, 49, 0.04),
            shade,
          );
        }
    }
  }
  // Copper dome.
  const profile = [
    [48.2, 14.55],
    [51.4, 14.45],
    [54, 13.95],
    [56.6, 13.25],
    [58.3, 12.7],
    [60.1, 11.9],
    [61.8, 10.95],
    [63.3, 9.9],
    [64.8, 8.6],
    [66.1, 7.2],
    [67.1, 6],
    [68, 4.7],
  ];
  const used = profile.filter(
    (_, i) => detail === 2 || tier(detail, [0, 2, 6, 11], [0, 1, 3, 5, 7, 9, 11]).includes(i),
  );
  ring(
    'copper',
    used.map(([y, r]) => [y, r, r]),
    copper,
  );
  if (detail) {
    // Broad ribs in pairs over the piers.
    const strip = (deg, half, lift) => {
      for (let i = 1; i + 1 < used.length; i++) {
        const [[y0, r0], [y1, r1]] = [used[i], used[i + 1]];
        const P = (r, y, k, e) => {
          const p = at(r + e, deg, k * half * (0.35 + (0.65 * r) / 14.5));
          return [p[0], y + e * 0.6, p[1]];
        };
        for (const [k0, k1] of [
          [1, 0],
          [0, -1],
        ])
          quad4(
            out,
            'copper',
            P(r0, y0, k0, k0 ? -0.05 : lift),
            P(r0, y0, k1, k1 ? -0.05 : lift),
            P(r1, y1, k1, k1 ? -0.05 : lift),
            P(r1, y1, k0, k0 ? -0.05 : lift),
            rib,
          );
      }
    };
    for (let i = 0; i < 8; i++)
      if (detail === 2) for (const k of [-6.4, 6.4]) strip(22.5 + i * 45 + k, 0.55, 0.36);
      else strip(22.5 + i * 45, 1.2, 0.5);
    if (detail === 2)
      for (let i = 0; i < 8; i++) {
        // Small round dormer at the foot of each panel.
        const F = wallFace(at(14.2, i * 45, 0.9), at(14.2, i * 45, -0.9)),
          o = disc(0.9, 53.6, 0.85, 8);
        panel(out, 'copper', F, o, [], rib, 0.55);
        reveal(out, 'copper', F, o.slice().reverse(), 0.55, -0.6, rib);
        panel(out, 'glass', F, disc(0.9, 53.6, 0.5, 8), [], glass, 0.6);
      }
  }
  // Lantern: gallery, columns, cap and spire with the cross.
  const m = tier(detail, 4, 6, 10);
  const lantern = (layers, paint = copper) =>
    lathe(out, 'copper', [0, 0], layers, m, paint, { capBottom: layers[0][0] === 79.6 });
  const pick = (layers, ids) => (detail === 2 ? layers : layers.filter((_, i) => ids.includes(i)));
  lantern(
    pick(
      [
        [67.6, 4.6, 4.6],
        [68.9, 4.7, 4.7],
        [69.6, 5.2, 5.2],
        [70.2, 5.2, 5.2],
        [70.2, 4.3, 4.3],
        [71.7, 4.2, 4.2],
        [71.7, 2.9, 2.9],
        [73.4, 2.7, 2.7],
      ],
      detail ? [0, 3, 5, 6, 7] : [0, 5, 7],
    ),
  );
  if (detail) {
    lantern(
      [
        [73.4, 1.5, 1.5],
        [79.6, 1.5, 1.5],
      ],
      rib,
    );
    for (let i = 0; i < 8; i++)
      lathe(
        out,
        'copper',
        at(2.25, i * 45 + 22.5),
        [
          [73.4, 0.34, 0.34],
          [79.6, 0.28, 0.28],
        ],
        detail === 2 ? 6 : 3,
        copper,
        { capTop: false },
      );
  } else
    lantern([
      [73.4, 2.4, 2.4],
      [79.6, 2.4, 2.4],
    ]);
  lantern(
    pick(
      [
        [79.6, 2.6, 2.6],
        [80.3, 3.2, 3.2],
        [81.3, 3.25, 3.25],
        [82.3, 2.6, 2.6],
        [82.6, 1.8, 1.8],
        [84.4, 1.75, 1.75],
        [85, 1.1, 1.1],
        [86, 0.75, 0.75],
        [89.6, 0.45, 0.45],
        [89.8, 0.7, 0.7],
        [90.8, 0.7, 0.7],
        [91.4, 0.2, 0.2],
      ],
      detail ? [0, 2, 3, 5, 7, 8, 11] : [0, 2, 5, 7, 11],
    ),
  );
  block(out, 'trim', [-0.13, -0.13, 0.13, 0.13], 91.4, 95.1, gold);
  block(out, 'trim', [-1.05, -0.11, 1.05, 0.11], 93.9, 94.2, gold, { bottom: true });
}

function make(out, detail) {
  body(out, detail);
  front(out, detail);
  for (const s of [-1, 1]) {
    tower(out, detail, s);
    chapel(out, detail, s * 22, 22.8, 5.1, true);
    chapel(out, detail, s * 23.4, -18.9, 4.7, false);
  }
  choir(out, detail);
  dome(out, detail);
}
export const buildSkyline = (out) => make(out, 0);
export const buildDistrict = (out) => make(out, 1);
export const buildMaster = (out) => make(out, 2);
