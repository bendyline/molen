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
  terra: { slot: 'wall', graph: 'stone_limestone', roughness: 0.88 },
  rubble: { slot: 'wall', graph: 'stone_ashlar', roughness: 0.92 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.72 },
  slate: { slot: 'roof', graph: 'slate', roughness: 0.86 },
  seam: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.74 },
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
function archivolt(out, slot, F, { u, w, y, h, head }, width, d, paint, n = 12) {
  const rise = head === 'round' ? w / 2 : head;
  const inner = openingRing({ u, w, y, h, head, n }).slice(1);
  const outer = openingRing({ u, w: w + 2 * width, y, h: h + width, head: rise + width, n }).slice(
    1,
  );
  inner.push([u - w / 2, y]);
  outer.push([u - w / 2 - width, y]);
  for (let i = 0; i + 1 < inner.length; i++) {
    const [p, q, r, s] = [inner[i], outer[i], outer[i + 1], inner[i + 1]];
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
      F.P(q[0], q[1], 0),
      F.P(r[0], r[1], 0),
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

// Meters in the station's own frame: +x along Wynkoop Street, +z towards it.
const terra = rgb('c6bda8'),
  terraLow = rgb('b0a38f'),
  rubble = rgb('a08878'),
  cream = rgb('d3c6aa'),
  slate = rgb('5b5f64'),
  seam = rgb('6d6f72'),
  green = rgb('33443d'),
  canopyTop = rgb('8b9a94'),
  roofPaint = rgb('d9d5c9'),
  neon = rgb('e5603d'),
  glass = rgb('46586a'),
  dark = rgb('2f3438'),
  frame = rgb('39423f');
const G = -1.5;
const AXIS = 2.85;

/** Hipped roof plane with an eave from a to b and a top edge given right to left. */
const slope = (out, slot, points, paint) => {
  for (let i = 1; i + 1 < points.length; i++)
    tri(out, slot, points[0], points[i], points[i + 1], paint);
};

function wingRoof(out, detail, side) {
  // side -1: left wing seen from the street, +1: right wing. X runs from the hall outwards.
  const at = side < 0 ? (x) => x : (x) => x;
  const [inner, flatEnd, r0, r1, end] =
    side < 0 ? [-23.4, -52.1, -56.9, -66.3, -78.3] : [28.7, 57.5, 62.3, 66.9, 78.9];
  const E = 12.95,
    F = 16.95,
    R = 19.55,
    z = 12,
    zf = 4.8;
  const P = (x, y, w) => [at(x), y, w];
  const face = (points) => {
    // Fan from the ridge keeps the concave outline inside the slope.
    slope(out, 'slate', side < 0 ? points : points.slice().reverse(), slate);
  };
  for (const s of [1, -1]) {
    const q = [
      [P(r0, R, 0), P(r1, R, 0), P(end, E, s * z)],
      [P(r0, R, 0), P(end, E, s * z), P(flatEnd, F, s * zf)],
      [P(end, E, s * z), P(inner, E, s * z), P(flatEnd, F, s * zf)],
      [P(inner, E, s * z), P(inner, F, s * zf), P(flatEnd, F, s * zf)],
    ];
    for (const t of q) face(s > 0 ? t : t.slice().reverse());
  }
  // The eave runs past the wall of the hall block: close its end there.
  for (const s of [1, -1]) {
    const t = [P(inner, E, s * z), P(inner, E, s * 11), P(inner, E + 0.555, s * 11)];
    slope(out, 'slate', s * side > 0 ? t.slice().reverse() : t, slate);
  }
  face([P(end, E, z), P(r1, R, 0), P(end, E, -z)]);
  face([P(flatEnd, F, -zf), P(r0, R, 0), P(flatEnd, F, zf)]);
  cap(
    out,
    'membrane',
    rect(Math.min(inner, flatEnd), -zf, Math.max(inner, flatEnd), zf),
    F,
    roofPaint,
  );
  const [x0, x1] = [Math.min(inner, end), Math.max(inner, end)];
  // Eave board and soffit.
  if (detail) block(out, 'trim', [x0, -z, x1, z], E - 0.35, E, green, { top: false, bottom: true });
  // Low hipped dormers at their mapped places.
  const wide =
    side < 0
      ? [
          [-62.2, 5],
          [-42.3, 4.2],
          [-33.8, 4.2],
        ]
      : [
          [38.2, 4.2],
          [46.9, 4.2],
          [64.4, 4.3],
        ];
  const narrow =
    side < 0 ? [-69.2, -55.2, -50.3, -45.6, -39.7, -27.5] : [32.2, 44.2, 48.5, 53.4, 58, 70.5];
  const dormer = (x, w, s) => {
    const z0 = s * 5,
      z1 = s * 10.5,
      [a, b] = [Math.min(z0, z1), Math.max(z0, z1)];
    block(out, 'trim', [x - w / 2, a, x + w / 2, b], 13.4, 15.1, dark, { top: false });
    const o = 0.4,
      e = [x - w / 2 - o, x + w / 2 + o],
      zz = s * 10.9,
      top = [x, 15.95, s * 8.6],
      back = [x, 15.95, s * 5.4];
    const T = (p, q, r) =>
      s > 0 ? tri(out, 'slate', p, q, r, slate) : tri(out, 'slate', p, r, q, slate);
    T([e[0], 15.1, zz], [e[1], 15.1, zz], top);
    T([e[1], 15.1, zz], [e[1], 15.1, s * 5.4], top);
    T([e[1], 15.1, s * 5.4], back, top);
    T([e[0], 15.1, s * 5.4], [e[0], 15.1, zz], top);
    T([e[0], 15.1, s * 5.4], top, back);
    if (detail === 2) {
      T([e[1], 15.1, zz], [e[0], 15.1, zz], [e[0], 15.1, s * 6]);
      T([e[1], 15.1, zz], [e[0], 15.1, s * 6], [e[1], 15.1, s * 6]);
    }
  };
  if (detail) {
    for (const [x, w] of wide) for (const s of [1, -1]) dormer(x, w, s);
    for (const x of narrow) dormer(x, 2.6, -1);
    const ex = side < 0 ? -74.1 : 74.2;
    block(out, 'trim', [ex - 2.4, -2.2, ex + 2.4, 2.2], 13.9, 15.4, dark, { top: false });
    const top = [ex + side * -1.6, 16.2, 0],
      c = rect(ex - 2.8, -2.6, ex + 2.8, 2.6);
    if (detail === 2) cap(out, 'trim', c, 15.4, dark, { down: true });
    c.forEach((a, i) => {
      const b = c[(i + 1) % 4];
      tri(out, 'slate', [a[0], 15.4, a[1]], [b[0], 15.4, b[1]], top, slate);
    });
  }
}

/** Openings of one wing front, measured from its outer end. */
function wingBays(pavilion, length, detail) {
  const mid = pavilion / 2;
  const high = { w: 1.9, y: 6.6, h: 3.7, head: 0.55, bars: [1, 0], bar: 0.13, barTint: cream };
  const low = { w: 1.9, y: 0.9, h: 3.4, head: 0.4, bars: [1, 1], bar: 0.06 };
  const near = pavilion > 30 ? [4, 9.4] : [3, 6.4];
  const at = [...near, pavilion - near[1], pavilion - near[0]];
  const rows = [
    ...at.flatMap((u) => [
      { ...high, u },
      { ...low, u },
    ]),
    { ...high, u: mid - 1.2, w: 1.5 },
    { ...high, u: mid + 1.2, w: 1.5 },
    { ...low, u: mid, w: 2.6, h: 4, head: 1.2, tint: dark },
  ];
  const n = Math.round((length - pavilion - 1.5) / 2.6);
  for (const o of bays(n, pavilion + 0.9, length - 0.6, {}))
    rows.push({ ...high, u: o.u, w: 1.25 }, { ...low, u: o.u, w: 1.25 });
  return rows.map((o) => (detail === 2 ? o : { ...o, head: undefined }));
}

function wing(out, detail, side) {
  const [x0, x1, pav] = side < 0 ? [-77.6, -23.4, 32.8] : [28.7, 78.2, 33.1];
  const L = x1 - x0;
  const windows = wingBays(pav, L, detail);
  const flip = (list, len) => list.map((o) => ({ ...o, u: len - o.u }));
  const fronts = [
    [
      [x0, 11.45],
      [x1, 11.45],
      side < 0 ? windows : flip(windows, L),
      L,
      side < 0 ? pav : L - pav,
      side < 0 ? pav / 2 : L - pav / 2,
    ],
    [
      [x1, -11.25],
      [x0, -11.25],
      side < 0 ? flip(windows, L) : windows,
      L,
      side < 0 ? L - pav : pav,
      side < 0 ? L - pav / 2 : pav / 2,
    ],
  ];
  const outer =
    side < 0
      ? [
          [x0, -11.25],
          [x0, 11.45],
        ]
      : [
          [x1, 11.45],
          [x1, -11.25],
        ];
  const W = 22.7;
  const endBays = wingBays(W, W, detail).slice(0, 11);
  fronts.push([outer[0], outer[1], endBays, W, null, W / 2]);
  for (const [a, b, list, len, pier, mid] of fronts) {
    if (detail === 0) {
      const F = wallFace(a, b);
      panel(
        out,
        'rubble',
        F,
        [
          [0, G],
          [len, G],
          [len, 12.9],
          [0, 12.9],
        ],
        [],
        rubble,
      );
      for (const [y, h] of [
        [6.6, 3.6],
        [0.9, 3.2],
      ])
        quad4(
          out,
          'rubble',
          F.P(1.5, y, 0.12),
          F.P(len - 1.5, y, 0.12),
          F.P(len - 1.5, y + h, 0.12),
          F.P(1.5, y + h, 0.12),
          mix(rubble, glass, 0.4),
        );
      continue;
    }
    const F = archWall(out, detail, 'rubble', a, b, G, 12.9, rubble, list, { recess: 0.3 });
    // Pale sandstone: corner piers, center bay, string courses and window heads.
    const strip = (u0, u1, y0, y1, d, holes = []) =>
      panel(
        out,
        'terra',
        F,
        [
          [u0, y0],
          [u1, y0],
          [u1, y1],
          [u0, y1],
        ],
        holes,
        cream,
        d,
      );
    const cut =
      detail === 2
        ? list.filter((o) => Math.abs(o.u - mid) < 1.5).map((o) => openingRing({ n: 12, ...o }))
        : [];
    strip(mid - 2.7, mid + 2.7, G, 12.6, detail === 2 ? 0.08 : 0.04, cut);
    strip(0, 1.1, G, 12.6, 0.08);
    strip(len - 1.1, len, G, 12.6, 0.08);
    if (pier !== null) strip(pier - 0.7, pier + 0.7, G, 12.6, 0.08);
    const gaps = [
      [1.1, mid - 2.7],
      [mid + 2.7, pier === null ? len - 1.1 : pier > mid ? pier - 0.7 : len - 1.1],
    ];
    if (pier !== null) gaps.push(pier > mid ? [pier + 0.7, len - 1.1] : [1.1, pier - 0.7]);
    if (pier !== null && pier < mid) gaps[0][0] = pier + 0.7;
    for (const [p, q] of gaps) {
      strip(p, q, 5.2, 5.6, 0.12);
      strip(p, q, 4.35, 4.75, 0.05);
    }
    if (detail === 2)
      for (const o of list)
        if (o.y > 5 && Math.abs(o.u - mid) > 2) archivolt(out, 'terra', F, o, 0.32, 0.12, cream, 6);
  }
}

// Letters as strokes in a unit box, for the station's sign.
const LETTERS = {
  A: [
    [0, 0, 0.5, 1],
    [0.5, 1, 1, 0],
    [0.22, 0.36, 0.78, 0.36],
  ],
  B: [
    [0, 0, 0, 1],
    [0, 1, 0.9, 1],
    [0.9, 1, 0.9, 0],
    [0.9, 0, 0, 0],
    [0, 0.52, 0.9, 0.52],
  ],
  E: [
    [0, 0, 0, 1],
    [0, 1, 1, 1],
    [0, 0.5, 0.85, 0.5],
    [0, 0, 1, 0],
  ],
  I: [[0.5, 0, 0.5, 1]],
  L: [
    [0, 0, 0, 1],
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
  S: [
    [1, 1, 0, 1],
    [0, 1, 0, 0.5],
    [0, 0.5, 1, 0.5],
    [1, 0.5, 1, 0],
    [1, 0, 0, 0],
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
    [0, 1, 0.5, 0.45],
    [1, 1, 0.5, 0.45],
    [0.5, 0.45, 0.5, 0],
  ],
};
/** Draw a word: `place(s)` gives the middle of each letter and its turn in the facade plane. */
function word(out, F, d, text, size, thick, place) {
  [...text].forEach((ch, i) => {
    if (ch === ' ') return;
    const { u, y, turn } = place(i),
      c = Math.cos(turn),
      s = Math.sin(turn);
    const at = (px, py) => [u + px * c - py * s, y + px * s + py * c];
    for (const [x0, y0, x1, y1] of LETTERS[ch]) {
      const a = [(x0 - 0.5) * size[0], (y0 - 0.5) * size[1]],
        b = [(x1 - 0.5) * size[0], (y1 - 0.5) * size[1]];
      const len = Math.hypot(b[0] - a[0], b[1] - a[1]),
        nx = (-(b[1] - a[1]) / len) * thick,
        ny = ((b[0] - a[0]) / len) * thick,
        ex = ((b[0] - a[0]) / len) * thick,
        ey = ((b[1] - a[1]) / len) * thick;
      const q = [
        at(a[0] - ex - nx, a[1] - ey - ny),
        at(b[0] + ex - nx, b[1] + ey - ny),
        at(b[0] + ex + nx, b[1] + ey + ny),
        at(a[0] - ex + nx, a[1] - ey + ny),
      ];
      const f = q.map((p) => F.P(p[0], p[1], d)),
        r = q.map((p) => F.P(p[0], p[1], d - 0.12));
      quad4(out, 'trim', ...f, neon);
      quad4(out, 'trim', r[3], r[2], r[1], r[0], mix(neon, dark, 0.55));
    }
  });
}
function sign(out, detail, F, u0, d, small) {
  const R = 19,
    top = 27.75,
    half = 0.545;
  const on = (t, r = R) => [u0 + r * Math.sin(t), top - R + r * Math.cos(t)];
  if (detail < 2) {
    const n = detail ? 8 : 4;
    for (let i = 0; i < n; i++) {
      const [a, b] = [-half + (2 * half * i) / n, -half + (2 * half * (i + 1)) / n];
      const q = [on(a, R - 0.7), on(b, R - 0.7), on(b, R + 0.7), on(a, R + 0.7)];
      const f = q.map((p) => F.P(p[0], p[1], d)),
        r = q.map((p) => F.P(p[0], p[1], d - 0.15));
      quad4(out, 'trim', ...f, mix(neon, roofPaint, 0.35));
      quad4(out, 'trim', r[3], r[2], r[1], r[0], mix(neon, dark, 0.5));
    }
    return;
  }
  const text = 'UNION STATION';
  word(out, F, d, text, [0.95, 1.35], 0.16, (i) => {
    const t = -half + 0.03 + ((2 * half - 0.06) * i) / (text.length - 1);
    const [u, y] = on(t);
    return { u, y, turn: -t };
  });
  if (small) {
    word(out, F, 0.95, 'TRAVEL', [0.8, 1.15], 0.14, (i) => ({
      u: u0 - 8.6 + i * 1.18,
      y: 22.15,
      turn: 0,
    }));
    word(out, F, 0.95, 'BY', [0.5, 0.8], 0.1, (i) => ({
      u: u0 + 1.1 + i * 0.75,
      y: 22.05,
      turn: 0.12,
    }));
    word(out, F, 0.95, 'TRAIN', [0.8, 1.15], 0.14, (i) => ({
      u: u0 + 3.6 + i * 1.22,
      y: 22.15,
      turn: 0,
    }));
  }
  // Steel frame behind the letters.
  for (let i = 0; i < 8; i++) {
    const [a, b] = [
      on(-half + (2 * half * i) / 8, R - 0.95),
      on(-half + (2 * half * (i + 1)) / 8, R - 0.95),
    ];
    beam(out, 'trim', F.P(a[0], a[1], d - 0.3), F.P(b[0], b[1], d - 0.3), 0.1, 0.1, dark);
    if (i) beam(out, 'trim', F.P(a[0], 22.7, d - 0.3), F.P(a[0], a[1], d - 0.3), 0.1, 0.1, dark);
  }
}

/** Half-round pediment with the clock or oculus, running back into the hall roof. */
function clock(out, detail, F, u, back, face) {
  const n = tier(detail, 6, 10, 18),
    r = 2.35,
    y = 23.9;
  const arc = (q, d) =>
    Array.from({ length: n + 1 }, (_, i) => {
      const t = (Math.PI * i) / n;
      return F.P(u + q * Math.cos(t), y + q * Math.sin(t), d);
    });
  const f = arc(r, 0.35),
    b = arc(r, -back),
    low = [F.P(u - r, 22.6, 0.35), F.P(u + r, 22.6, 0.35)],
    lowBack = [F.P(u - r, 22.6, -back), F.P(u + r, 22.6, -back)];
  slope(out, 'terra', [low[0], low[1], ...f], terra);
  slope(out, 'terra', [lowBack[1], lowBack[0], ...b.slice().reverse()], terra);
  for (let i = 0; i < n; i++) quad4(out, 'terra', f[i], b[i], b[i + 1], f[i + 1], terra);
  quad4(out, 'terra', low[1], lowBack[1], b[0], f[0], terra);
  quad4(out, 'terra', lowBack[0], low[0], f[n], b[n], terra);
  const disc = (q, d, paint, slot) => {
    const m = tier(detail, 8, 12, 24);
    slope(
      out,
      slot,
      Array.from({ length: m }, (_, i) =>
        F.P(u + q * Math.cos((2 * Math.PI * i) / m), y + q * Math.sin((2 * Math.PI * i) / m), d),
      ),
      paint,
    );
  };
  disc(1.5, 0.42, face ? dark : terraLow, 'trim');
  disc(1.22, 0.48, face ? rgb('c9cfcb') : dark, 'glass');
  if (face && detail === 2) {
    disc(0.75, 0.52, dark, 'glass');
    for (const [t, l, w] of [
      [0.05, 1.05, 0.06],
      [-2.2, 0.75, 0.08],
    ]) {
      const [c, s] = [Math.sin(t), Math.cos(t)];
      quad4(
        out,
        'trim',
        F.P(u - s * w, y + c * w, 0.57),
        F.P(u + s * w, y - c * w, 0.57),
        F.P(u + c * l + s * w, y + s * l - c * w, 0.57),
        F.P(u + c * l - s * w, y + s * l + c * w, 0.57),
        roofPaint,
      );
    }
  }
}

function hall(out, detail) {
  const [x0, x1, z0, z1] = [-23.4, 28.7, -11.25, 33];
  const [h0, h1, k0, k1] = [-13.1, 18.8, -11.9, 33.2];
  const arches = [-6.1, 0, 6.1].map((d) => ({
    w: 4,
    y: 6.9,
    h: 8.6,
    head: 'round',
    bars: [5, 2],
    bar: 0.06,
    far: true,
    n: detail ? undefined : 4,
  }));
  for (const a of arches) if (!a.n) delete a.n;
  // Lower blocks on both sides of the hall.
  const upper = { w: 2.4, y: 11.5, h: 2.7, bars: [1, 1] },
    lower = { w: 2.4, y: 7.4, h: 2, bars: [1, 0] },
    ground = { w: 2.2, y: 1.1, h: 3, head: 0.4, bars: [1, 0] };
  const trio = (u) => [
    { ...upper, u },
    { ...lower, u },
    { ...ground, u },
  ];
  const blockSide = [0, 1, 2, 3].flatMap((i) => trio(3.2 + i * 5.1));
  const A = (a, b, list) =>
    archWall(out, detail, 'terra', a, b, G, 19.7, terra, detail ? list : [], { recess: 0.35 });
  const west = A([x0, 11.45], [x0, z1], blockSide),
    east = A(
      [x1, z1],
      [x1, 11.45],
      blockSide.map((o) => ({ ...o, u: z1 - 11.45 - o.u })),
    );
  const south = [A([x0, z1], [-15.8, z1], trio(3.8)), A([21.5, z1], [x1, z1], trio(3.4))];
  const north = [
    A([h0 - 1, z0], [x0, z0], [...trio(2.6), ...trio(6.8)]),
    A([x1, z0], [20, z0], [...trio(2.4), ...trio(6.4)]),
  ];
  for (const [xa, xb] of [
    [x0, h0],
    [h1, x1],
  ]) {
    cap(out, 'membrane', rect(xa, z0, xb, z1), 17.4, roofPaint);
    // Wall over the wing roof, and the inner side of the parapet.
    const o = xa === x0 ? xa : xb,
      s = xa === x0 ? 1 : -1;
    if (s > 0) wall(out, 0, 'terra', [o, z0], [o, 11.45], 12.5, 19.7, terra);
    else wall(out, 0, 'terra', [o, 11.45], [o, z0], 12.5, 19.7, terra);
    const inner = o + s * 0.5;
    const flip = (p, q) => (s > 0 ? [q, p] : [p, q]);
    wall(out, 0, 'terra', ...flip([inner, z0], [inner, z1]), 17.4, 19.7, terra);
    cap(out, 'terra', rect(Math.min(o, inner), z0, Math.max(o, inner), z1), 19.7, terra);
    const [ea, eb] = s > 0 ? [inner, h0] : [h1, inner];
    for (const [za, zb] of [
      [z0, z0 + 0.5],
      [z1 - 0.5, z1],
    ])
      cap(out, 'terra', rect(ea, za, eb, zb), 19.7, terra);
    wall(out, 0, 'terra', [ea, z0 + 0.5], [eb, z0 + 0.5], 17.4, 19.7, terra);
    wall(out, 0, 'terra', [eb, z1 - 0.5], [ea, z1 - 0.5], 17.4, 19.7, terra);
    if (detail) {
      const F = [];
      F.push([
        [xa === x0 ? x0 : 21.5, z1],
        [xa === x0 ? -15.8 : x1, z1],
      ]);
      F.push(
        s > 0
          ? [
              [x0, z0],
              [x0, z1],
            ]
          : [
              [x1, z1],
              [x1, z0],
            ],
      );
      F.push(
        s > 0
          ? [
              [h0 - 1, z0],
              [x0, z0],
            ]
          : [
              [x1, z0],
              [20, z0],
            ],
      );
      for (const [a, b] of F) {
        const W = wallFace(a, b);
        for (const [y0, y1, d] of [[17, 17.6, 0.55]]) ledge(out, W, 0, W.length, y0, y1, d, terra);
      }
    }
  }
  // Plant rooms on the side roofs.
  if (detail)
    for (const p of [
      [-19.2, 10, -16.2, 17.5],
      [-19.2, 22, -16.2, 29],
      [20.8, -7.6, 23.9, -1],
      [19.6, 3.2, 23.1, 7.6],
      [20.8, 12.5, 24, 19.5],
      [20.8, 22, 24, 29],
    ])
      block(out, 'seam', p, 17.4, 20.1, seam);
  // Hall: street front with three arches between two projecting pavilions.
  const front = arches.map((o, i) => ({ ...o, u: AXIS + 6.1 + (i - 1) * 6.1 }));
  const doors = [0, 1, 2].map((i) => ({ ...ground, u: AXIS + 6.1 + (i - 1) * 6.1, w: 2.8 }));
  const F = archWall(out, detail, 'terra', [-6.1, k1], [11.8, k1], G, 22.9, terra, [
    ...front,
    ...(detail ? doors : []),
  ]);
  if (detail)
    for (const o of front)
      archivolt(out, 'terra', F, o, 0.85, 0.22, terraLow, detail === 2 ? 14 : 6);
  const pavilion = [
    {
      ...ground,
      u: 4.85,
      w: 3.7,
      h: 3.4,
      y: 0.3,
      head: 0.9,
      bars: [3, 1],
      tint: dark,
      recess: 0.9,
    },
  ];
  const zp = 34.6;
  for (const [a, b] of [
    [-15.8, -6.1],
    [11.8, 21.5],
  ]) {
    const W = archWall(
      out,
      detail,
      'terra',
      [a, zp],
      [b, zp],
      G,
      23.7,
      terra,
      detail ? pavilion : [],
    );
    wall(out, 0, 'terra', [a, 29.5], [a, zp], G, 23.7, terra);
    wall(out, 0, 'terra', [b, zp], [b, 29.5], G, 23.7, terra);
    wall(out, 0, 'terra', [b, 29.5], [a, 29.5], 17.4, 23.7, terra);
    cap(out, 'terra', rect(a, 29.5, b, zp), 23.7, terra);
    if (detail) {
      ledge(out, W, -0.7, W.length + 0.7, 20.5, 21.4, 0.8, terra);
      // Tall relief with a cartouche between the rusticated piers.
      const relief = (u0, u1, y0, y1, d, paint) => ledge(out, W, u0, u1, y0, y1, d, paint);
      relief(3, 6.7, 8.6, 9, 0.3, terraLow);
      relief(3.4, 6.3, 9, 16.8, 0.14, mix(terra, terraLow, 0.6));
      relief(4, 5.7, 12.8, 16.2, 0.3, terra);
      relief(4.2, 5.5, 17, 19.6, 0.5, terra);
      if (detail === 2)
        for (let k = 0; k < 13; k++)
          for (const [p, q] of [
            [0.15, 2.7],
            [7, 9.55],
          ])
            relief(p, q, 7.4 + k, 7.4 + k + 0.82, 0.08, terra);
    }
  }
  // Track side and the upper side walls.
  const track = [
    front.map((o, i) => ({ ...o, u: 17.15 + (i - 1) * 6.1 })),
    detail ? [0, 1, 2].map((i) => ({ ...ground, u: 17.15 + (i - 1) * 6.1, w: 2.8 })) : [],
  ].flat();
  const B = archWall(out, detail, 'terra', [20, k0], [-14.1, k0], G, 22.9, terra, track);
  if (detail)
    for (const o of track.slice(0, 3))
      archivolt(out, 'terra', B, o, 0.85, 0.22, terraLow, detail === 2 ? 14 : 6);
  const L = wall(out, 0, 'terra', [h0, k0], [h0, 29.5], 17.4, 22.9, terra),
    Rr = wall(out, 0, 'terra', [h1, 29.5], [h1, k0], 17.4, 22.9, terra);
  for (const [a, b] of [
    [
      [-14.1, k0],
      [-14.1, z0],
    ],
    [
      [20, z0],
      [20, k0],
    ],
  ])
    wall(out, 0, 'terra', a, b, G, 22.9, terra);
  for (const [a, b] of [
    [
      [-14.1, z0],
      [h0, z0],
    ],
    [
      [h1, z0],
      [20, z0],
    ],
  ])
    wall(out, 0, 'terra', [a[0], a[1] + 1.2], [b[0], b[1] + 1.2], 17.4, 22.9, terra);
  for (const [a, b] of [
    [
      [-14.1, z0],
      [-14.1, z0 + 1.2],
    ],
    [
      [20, z0 + 1.2],
      [20, z0],
    ],
  ])
    wall(out, 0, 'terra', a, b, 17.4, 22.9, terra);
  cap(out, 'terra', rect(-14.1, k0, 20, z0 + 1.2), 22.9, terra);
  if (detail) {
    ledge(out, F, 0, F.length, 20.5, 21.3, 0.7, terra);
    ledge(out, B, 0, B.length, 20.5, 21.3, 0.7, terra);
    ledge(out, L, 0, L.length, 21, 21.6, 0.5, terra);
    ledge(out, Rr, 0, Rr.length, 21, 21.6, 0.5, terra);
  }
  // Attic walk and the metal roof: steep hipped sides, then a nearly flat top.
  cap(out, 'terra', rect(h0, z0 + 1.2, h1, k1), 22.9, terra, {
    holes: [rect(h0 + 1, -9, h1 - 1, 31.5)],
  });
  const eave = rect(h0 + 1, -9, h1 - 1, 31.5),
    brk = rect(-7.6, -4.6, 13.2, 27);
  const ridge = [
    [AXIS, 27.55, 3],
    [AXIS, 27.55, 19.5],
  ];
  eave.forEach((a, i) => {
    const b = eave[(i + 1) % 4],
      c = brk[(i + 1) % 4],
      d = brk[i];
    quad4(
      out,
      'seam',
      [a[0], 22.9, a[1]],
      [b[0], 22.9, b[1]],
      [c[0], 26.6, c[1]],
      [d[0], 26.6, d[1]],
      seam,
    );
  });
  const Q = brk.map(([x, z]) => [x, 26.6, z]);
  tri(out, 'seam', Q[0], Q[1], ridge[1], seam);
  quad4(out, 'seam', Q[1], Q[2], ridge[0], ridge[1], seam);
  tri(out, 'seam', Q[2], Q[3], ridge[0], seam);
  quad4(out, 'seam', Q[3], Q[0], ridge[1], ridge[0], seam);
  clock(out, detail, F, AXIS + 6.1, 6.5, true);
  clock(out, detail, B, 20 - AXIS, 7.5, true);
  clock(out, detail, L, 22.9, 5, false);
  clock(out, detail, Rr, 29.5 - 11, 5, false);
  sign(out, detail, F, AXIS + 6.1, -0.6, true);
  sign(out, detail, B, 20 - AXIS, -0.9, false);
}

/** Box on a facade line, projecting `d` meters: cornices, reliefs and rusticated courses. */
function ledge(out, F, u0, u1, y0, y1, d, paint) {
  const p = (u, y, e) => F.P(u, y, e);
  quad4(out, 'terra', p(u0, y0, d), p(u1, y0, d), p(u1, y1, d), p(u0, y1, d), paint);
  quad4(out, 'terra', p(u0, y1, d), p(u1, y1, d), p(u1, y1, 0), p(u0, y1, 0), paint);
  quad4(out, 'terra', p(u0, y0, 0), p(u1, y0, 0), p(u1, y0, d), p(u0, y0, d), paint);
  quad4(out, 'terra', p(u0, y0, 0), p(u0, y0, d), p(u0, y1, d), p(u0, y1, 0), paint);
  quad4(out, 'terra', p(u1, y0, d), p(u1, y0, 0), p(u1, y1, 0), p(u1, y1, d), paint);
  // Past the corners of a wall the back of the ledge shows as well.
  if (u0 < 0)
    for (const [q, w] of [
      [u0, 0],
      [u1 + u0, u1],
    ])
      quad4(out, 'terra', p(w, y0, 0), p(q, y0, 0), p(q, y1, 0), p(w, y1, 0), paint);
}

/** Iron canopy round the street side of the hall, hung from the walls. */
function canopy(out, detail) {
  const ring = [
    [-36.6, 11.45],
    [-36.6, 15.3],
    [-29.35, 15.3],
    [-29.35, 37.7],
    [-21.3, 37.7],
    [-21.3, 39.5],
    [26.4, 39.5],
    [26.4, 37.7],
    [34.15, 37.7],
    [34.15, 15.2],
    [40, 15.2],
    [40, 11.45],
    [28.7, 11.45],
    [28.7, 33],
    [21.5, 33],
    [21.5, 34.6],
    [11.8, 34.6],
    [11.8, 33.2],
    [-6.1, 33.2],
    [-6.1, 34.6],
    [-15.8, 34.6],
    [-15.8, 33],
    [-23.4, 33],
    [-23.4, 11.45],
  ];
  prism(out, 'trim', ring, 5.95, 6.65, green, { roof: 'seam', roofPaint: canopyTop, bottom: true });
  if (detail < 2) return;
  const rod = (x, z, dx, dz) =>
    beam(out, 'trim', [x, 10.4, z], [x + dx, 6.6, z + dz], 0.09, 0.09, dark);
  for (const x of [-21.8, -16.6, 22.3, 27.4]) rod(x, 33, 0, 4.2);
  for (const x of [-6.6, -0.2, 5.9, 12.3]) rod(x, x > -6.1 && x < 11.8 ? 33.2 : 34.6, 0, 4.4);
  for (const z of [16, 21, 26, 31]) {
    rod(-23.4, z, -4.6, 0);
    rod(28.7, z, 4.2, 0);
  }
}

function make(out, detail) {
  for (const side of [-1, 1]) {
    wing(out, detail, side);
    wingRoof(out, detail, side);
  }
  hall(out, detail);
  canopy(out, detail);
}
export const buildSkyline = (out) => make(out, 0);
export const buildDistrict = (out) => make(out, 1);
export const buildMaster = (out) => make(out, 2);
