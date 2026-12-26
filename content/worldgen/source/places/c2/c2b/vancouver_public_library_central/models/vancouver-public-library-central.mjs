import {
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';

export const surfaces = {
  wall: { slot: 'wall', graph: 'concrete_panel', roughness: 0.9 },
  base: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.92 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.6 },
  gravel: { slot: 'roof', graph: 'membrane', roughness: 0.92 },
  plants: { slot: 'roof', localRef: 'palette:#ffffff', roughness: 0.96 },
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

// Meters: +x runs along Homer Street towards Georgia Street (northeast), +z towards Hamilton Street
// (southeast). Level 0 is the plaza in front of the concourse.
const sand = rgb('b2927c'),
  shade = rgb('8d7463'),
  paving = rgb('a58f82'),
  roofing = rgb('a19d95'),
  fescue = rgb('7f8f7e'),
  hedge = rgb('6c7b51'),
  steel = rgb('9fa6a8'),
  skylight = rgb('8ba3ac'),
  screen = rgb('46565e'),
  glass = rgb('40576a'),
  frame = rgb('4a4541');
const G = -5;

// ---- Oval ring ----------------------------------------------------------------------------------
const CENTER = [-8.8, -20];
const RADII = [
  47, 46.85, 46.45, 45.6, 44.6, 43.4, 41.9, 40.1, 38.4, 37.15, 36.1, 35.3, 34.65, 34.15, 33.9,
  33.85,
];
function radius(deg) {
  const a = Math.abs(((((deg + 180) % 360) + 360) % 360) - 180),
    q = (a > 90 ? 180 - a : a) / 6,
    i = Math.min(14, Math.floor(q));
  return RADII[i] + (RADII[i + 1] - RADII[i]) * (q - i);
}
/** Point of the ring at an angle, `d` meters outside the front of its columns. */
function at(deg, d = 0) {
  const t = (deg * Math.PI) / 180,
    r = radius(deg);
  const p = (e) => {
    const s = ((deg + e) * Math.PI) / 180;
    return [Math.cos(s) * radius(deg + e), Math.sin(s) * radius(deg + e)];
  };
  const [a, b] = [p(-1), p(1)],
    l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  return [
    CENTER[0] + r * Math.cos(t) + (d * (b[1] - a[1])) / l,
    CENTER[1] + r * Math.sin(t) - (d * (b[0] - a[0])) / l,
  ];
}
const SIDE = [-34.1, -26.4, -18.7, -11, -3.4, 4, 11.3, 18.7, 26.1, 33.5];
const FRONT = [49, 40.7, 32.5, 24, 14.6, 4.9]
  .map((v) => -90 - v)
  .concat([4.9, 14.6, 24, 32.5, 40.7, 49].map((v) => -90 + v));
const RINGS = [
  { ends: [-35.7, 35.1], piers: SIDE },
  { ends: [-140.6, -39.4], piers: FRONT },
  { ends: [144.9, 215.7], piers: SIDE.map((v) => 180 - v).reverse() },
];
// Sill and head of the arcade, the two glazed tiers and the open top tier.
const TIERS = [
  [0, 7.95],
  [10.6, 17.6],
  [20.5, 27.3],
  [29.95, 36.75],
];
const TOP = 39;
const BACK = -4.8;

/** Frame of a pier: u along the ring, d outward. */
function pierFrame(deg) {
  const c = at(deg),
    o = at(deg, 1),
    n = [o[0] - c[0], o[1] - c[1]];
  return (u, d, y) => [c[0] - n[1] * u + n[0] * d, y, c[1] + n[0] * u + n[1] * d];
}
/** Upright box on a pier frame; `faces` picks front, back, left and right. */
function post(out, P, u0, u1, d0, d1, y0, y1, paint, faces = 'fblr') {
  const q = (a, b) => quad4(out, 'wall', P(...a, y0), P(...b, y0), P(...b, y1), P(...a, y1), paint);
  if (faces.includes('f')) q([u1, d1], [u0, d1]);
  if (faces.includes('b')) q([u0, d0], [u1, d0]);
  if (faces.includes('l')) q([u0, d1], [u0, d0]);
  if (faces.includes('r')) q([u1, d0], [u1, d1]);
}
/** Curved band between two angles: outer face, inner face, top and soffit. */
function band(out, a, b, d0, d1, y0, y1, parts, paint, slot = 'wall') {
  const [p, q, r, s] = [at(a, d1), at(b, d1), at(b, d0), at(a, d0)];
  const v = ([x, z], y) => [x, y, z];
  if (parts.includes('f')) quad4(out, slot, v(q, y0), v(p, y0), v(p, y1), v(q, y1), paint);
  if (parts.includes('b')) quad4(out, slot, v(s, y0), v(r, y0), v(r, y1), v(s, y1), paint);
  if (parts.includes('t')) quad4(out, slot, v(p, y1), v(s, y1), v(r, y1), v(q, y1), paint);
  if (parts.includes('u')) quad4(out, slot, v(p, y0), v(q, y0), v(r, y0), v(s, y0), paint);
}
/** Wall across the end of a ring segment with one arch in each tier. */
function ringEnd(out, detail, deg, turn) {
  const [p, q] = [at(deg, 0.12), at(deg, BACK)];
  const [a, b] = turn > 0 ? [p, q] : [q, p];
  const F = wallFace(a, b),
    u = F.length / 2;
  if (detail < 2) {
    quad4(
      out,
      'wall',
      F.P(0, G, 0),
      F.P(F.length, G, 0),
      F.P(F.length, TOP, 0),
      F.P(0, TOP, 0),
      sand,
    );
    for (const [y0, y1] of detail ? TIERS : [])
      quad4(
        out,
        'glass',
        F.P(u - 1.1, y0 + 0.1, 0.06),
        F.P(u + 1.1, y0 + 0.1, 0.06),
        F.P(u + 1.1, y1 - 0.5, 0.06),
        F.P(u - 1.1, y1 - 0.5, 0.06),
        glass,
      );
    return;
  }
  const holes = TIERS.map(([y0, y1]) =>
    openingRing({ u, w: 2.3, y: y0 + 0.08, h: y1 - y0 - 0.6, head: 'round', n: 8 }),
  );
  panel(
    out,
    'wall',
    F,
    [
      [0, G],
      [F.length, G],
      [F.length, TOP],
      [0, TOP],
    ],
    holes,
    sand,
  );
  holes.forEach((ring, k) => {
    const t = k === 1 || k === 2 ? 0.5 : 0.8;
    ring.forEach((v, i) => {
      const w = ring[(i + 1) % ring.length];
      quad4(
        out,
        'wall',
        F.P(v[0], v[1], 0),
        F.P(w[0], w[1], 0),
        F.P(w[0], w[1], -t),
        F.P(v[0], v[1], -t),
        shade,
      );
    });
    if (k === 1 || k === 2) panel(out, 'glass', F, ring, [], glass, -t);
    else if (k === 0) panel(out, 'glass', F, ring, [], mix(glass, shade, 0.4), -t);
  });
  // Raised strips left and right of the arches, as the columns of the other piers.
  for (const [u0, u1] of [
    [0, 0.95],
    [F.length - 0.95, F.length],
  ]) {
    const f = (s, e, d, g) =>
      quad4(out, 'wall', F.P(s, G, d), F.P(e, G, g), F.P(e, TOP, g), F.P(s, TOP, d), sand);
    quad4(
      out,
      'wall',
      F.P(u0, TOP, 0.16),
      F.P(u1, TOP, 0.16),
      F.P(u1, TOP, -0.05),
      F.P(u0, TOP, -0.05),
      sand,
    );
    f(u0, u1, 0.16, 0.16);
    if (u0 > 0) f(u0, u0, 0, 0.16);
    else f(u1, u1, 0.16, 0);
    if (u0 > 0) f(u1, u1, 0.16, -0.05);
    else f(u0, u0, -0.05, 0.16);
  }
}
/** Rounded beam between the outer and the inner columns of the open top tier. */
function crossArch(out, P) {
  const [y0, y1] = [34.3, 36.75],
    n = 4,
    [d0, d1] = [-3.7, -1.05];
  const curve = Array.from({ length: n + 1 }, (_, i) => {
    const t = (Math.PI * i) / n;
    return [(d0 + d1) / 2 - ((d1 - d0) / 2) * Math.cos(t), y0 + 1.95 * Math.sin(t)];
  });
  const top = TOP - 0.05;
  for (let i = 0; i < n; i++) {
    const [[a, ya], [b, yb]] = [curve[i], curve[i + 1]];
    quad4(out, 'wall', P(0.75, a, ya), P(0.75, b, yb), P(0.75, b, top), P(0.75, a, top), shade);
    quad4(out, 'wall', P(-0.75, b, yb), P(-0.75, a, ya), P(-0.75, a, top), P(-0.75, b, top), shade);
    quad4(out, 'wall', P(-0.75, a, ya), P(-0.75, b, yb), P(0.75, b, yb), P(0.75, a, ya), shade);
  }
  quad4(
    out,
    'wall',
    P(0.75, d0, top),
    P(0.75, d1, top),
    P(-0.75, d1, top),
    P(-0.75, d0, top),
    sand,
  );
}
function ring(out, detail) {
  for (const { piers } of RINGS) {
    const half = (deg) =>
      1.09 / Math.hypot(...[0, 1].map((k) => at(deg + 0.5)[k] - at(deg - 0.5)[k]));
    const ends = [piers[0] - half(piers[0]), piers.at(-1) + half(piers.at(-1))];
    ringEnd(out, detail, ends[0], 1);
    ringEnd(out, detail, ends[1], -1);
    const stops = [ends[0], ...piers.slice(1, -1), ends[1]];
    for (let i = 0; i + 1 < stops.length; i++) {
      const [a, b] = [stops[i], stops[i + 1]],
        [pa, pb] = [piers[i], piers[i + 1]];
      if (!detail) {
        band(out, a, b, BACK, 0, G, TOP, 'fbt', sand);
        const k = 0.17 * (pb - pa);
        for (const [y0, y1] of TIERS.slice(1))
          band(out, pa + k, pb - k, 0, 0.14, y0, y1, 'f', y0 > 25 ? shade : mix(glass, sand, 0.12));
        continue;
      }
      const near = detail === 2;
      // Beams with their projecting edge.
      const w = 1.07 / radius(pa) / (Math.PI / 180),
        v = 1.07 / radius(pb) / (Math.PI / 180);
      band(out, a, b, 0, 0.3, G, 0, 'ft', shade);
      for (const [y0, y1] of [
        [7.95, 10.25],
        [17.6, 20.15],
        [27.3, 29.6],
      ]) {
        band(out, a, b, 0, 0.12, y0, y1, 'f', sand);
        // The edge leans out from the beam and has a flat top.
        const e = [at(a, 0.12), at(b, 0.12), at(b, 0.45), at(a, 0.45)];
        quad4(
          out,
          'wall',
          [e[1][0], y1, e[1][1]],
          [e[0][0], y1, e[0][1]],
          [e[3][0], y1 + 0.35, e[3][1]],
          [e[2][0], y1 + 0.35, e[2][1]],
          shade,
        );
        if (near) {
          band(out, a, b, -0.65, 0.45, y1, y1 + 0.35, 't', shade);
          const p = (k, y) => [e[k][0], y, e[k][1]];
          if (a === ends[0]) tri(out, 'wall', p(0, y1), p(0, y1 + 0.35), p(3, y1 + 0.35), shade);
          if (b === ends[1]) tri(out, 'wall', p(1, y1), p(2, y1 + 0.35), p(1, y1 + 0.35), shade);
        }
        if (near) {
          band(out, a, b, y0 < 8 ? -3.6 : -0.62, 0.12, y0, y1, 'u', shade);
          if (y0 > 8)
            for (const m of [0.33, 0.67])
              band(
                out,
                a + (b - a) * m - 0.55,
                a + (b - a) * m + 0.55,
                0,
                0.17,
                y0 + 0.85,
                y0 + 1.65,
                'f',
                mix(sand, shade, 0.55),
              );
        }
      }
      if (near) {
        band(out, a, b, -1.05, 0.12, 36.75, TOP - 0.4, 'fbu', sand);
        band(out, a, b, -1.05, 0.34, TOP - 0.4, TOP, 'ftub', sand);
      } else band(out, a, b, -1.05, 0.2, 36.75, TOP, 'fbut', sand);
      band(out, a, b, BACK, -3.7, 36.75, TOP - 0.05, near ? 'fbtu' : 'fbt', sand);
      band(out, a, b, BACK, near ? -0.65 : 0.12, 28.9, 29.95, 'tb', paving);
      if (near) {
        // Set-back glazing of the two tiers and the shop glass behind the arcade.
        for (const [y0, y1] of [TIERS[1], TIERS[2]]) {
          band(out, pa + w * 0.9, pb - v * 0.9, -1, -0.6, y0 - 0.1, y1 + 0.1, 'f', glass, 'glass');
          for (const m of [1 / 3, 2 / 3])
            band(
              out,
              pa + (pb - pa) * m - 0.08,
              pa + (pb - pa) * m + 0.08,
              -1,
              -0.5,
              y0,
              y1,
              'f',
              frame,
              'trim',
            );
          for (const m of [0.25, 0.5, 0.75])
            band(
              out,
              pa + w,
              pb - v,
              -1,
              -0.52,
              y0 + (y1 - y0) * m - 0.06,
              y0 + (y1 - y0) * m + 0.06,
              'f',
              frame,
              'trim',
            );
        }
        band(out, a, b, -4, -3.6, 0, 8, 'f', mix(glass, shade, 0.25), 'glass');
        for (const m of [0, 0.33, 0.67])
          band(
            out,
            pa + (pb - pa) * m - 0.1,
            pa + (pb - pa) * m + 0.1,
            -4,
            -3.48,
            0,
            8,
            'f',
            frame,
            'trim',
          );

        band(out, a, b, -3.6, 0.3, 0, 0.06, 't', paving);
        // Inner side of the end walls behind the first and the last columns.
        for (const [end, turn] of [
          [ends[0], 1],
          [ends[1], -1],
        ])
          if (end === (turn > 0 ? a : b)) {
            const [p, q] = [at(end + turn * 1.2, -0.6), at(end + turn * 1.2, -3.6)];
            const [m, n] = turn > 0 ? [q, p] : [p, q];
            quad4(
              out,
              'wall',
              [m[0], 0, m[1]],
              [n[0], 0, n[1]],
              [n[0], 8, n[1]],
              [m[0], 8, m[1]],
              shade,
            );
          }
      } else {
        const k = 0.18 * (pb - pa);
        band(out, a, b, 0, 0, 0, 29.6, 'f', sand);
        for (const [y0, y1] of TIERS.slice(0, 3))
          band(out, pa + k, pb - k, 0, 0.07, y0, y1, 'f', glass, 'glass');
      }
    }
    for (const deg of piers) {
      const P = pierFrame(deg);
      TIERS.forEach(([y0, y1], k) => {
        if (k < 3 && detail < 2) return;
        if (!detail) return;
        const back = k === 0 || k === 3 ? -1.05 : -0.62;
        if (detail === 1) return post(out, P, -1.07, 1.07, back, 0, y0, y1, sand);
        for (const s of [-1, 1]) {
          const last = deg === (s > 0 ? piers.at(-1) : piers[0]);
          const faces = (back < -1 ? 'fblr' : 'flr').replace(last ? (s > 0 ? 'r' : 'l') : '-', '');
          post(
            out,
            P,
            s > 0 ? 0.15 : last ? -1.09 : -1.07,
            s > 0 ? (last ? 1.09 : 1.07) : -0.15,
            back,
            last ? 0.12 : 0,
            y0,
            y1,
            sand,
            faces,
          );
        }
        post(out, P, -0.15, 0.15, -0.6, -0.45, y0, y1, shade, 'f');
      });
      if (detail) post(out, P, -0.8, 0.8, BACK, -3.7, 29.95, 36.75, sand);
      if (detail === 2) crossArch(out, P);
    }
  }
  // Dark glass in the slits between the three parts, set well back.
  for (const [a, b] of [
    [-39.4, -35.7],
    [215.7, 219.4],
  ])
    band(out, a, b, -4.2, -3.6, G, 29.4, 'f', screen, 'glass');
  if (detail === 2)
    for (const [a, b] of [
      [-39.4, -35.7],
      [215.7, 219.4],
    ])
      for (let y = 2.5; y < 28; y += 2.85)
        band(out, a, b, -4.2, -3.5, y, y + 0.25, 'f', steel, 'trim');
}

// ---- Library block and gardens inside the ring --------------------------------------------------
const Z = -1.5; // The lidar lies this much southeast of the mapped outlines; plans below are lidar plans.
const shift = (pts) => pts.map(([x, z]) => [x, z + Z]);
function library(out, detail) {
  const inner = RINGS.flatMap(({ ends }) => {
    const n = detail === 2 ? 9 : detail ? 5 : 3;
    return Array.from({ length: n + 1 }, (_, i) =>
      at(ends[0] + ((ends[1] - ends[0]) * i) / n, BACK + 0.02),
    );
  });
  // Planted terrace at the level of the open top tier, from the east end of the ring round the north.
  const order = [
    ...inner.slice(inner.length / 3, (2 * inner.length) / 3),
    ...inner.slice(0, inner.length / 3),
    ...inner.slice((2 * inner.length) / 3),
  ];
  cap(out, 'plants', order, 29, hedge);
  const B = ([x0, z0, x1, z1], y0, y1, paint, roof, roofPaint) =>
    block(out, 'wall', [x0, z0 + Z, x1, z1 + Z], y0, y1, paint, { roof, roofPaint });
  const pale = rgb('c3bdb2');
  B([-40.3, -41.5, 22.2, -33], 28.8, 33.9, pale, 'gravel', roofing);
  B([-40.3, -33, 22.2, -10.5], 28.8, 37.9, pale, 'plants', fescue);
  B([-40.3, -10.5, -29.5, -4], 28.8, 37.9, pale, 'plants', fescue);
  B([-40.3, -10.5, 22.2, 4.2], 28.8, 33.6, pale, 'plants', hedge);
  B([12, -12, 22, -4], 33, 40.3, steel, 'gravel', steel);
  B([-19.4, -21.6, -12.4, -15.6], 37, 40.3, steel, 'gravel', steel);
  if (!detail) return;
  // Glass of the two upper floors behind their terraces, with pale mullions.
  const strip = (a, b, y0, y1, n) => {
    const F = wallFace(a, b);
    quad4(
      out,
      'glass',
      F.P(0.6, y0, 0.06),
      F.P(F.length - 0.6, y0, 0.06),
      F.P(F.length - 0.6, y1, 0.06),
      F.P(0.6, y1, 0.06),
      glass,
    );
    if (detail === 2)
      for (let i = 1; i < n; i++)
        quad4(
          out,
          'trim',
          F.P((F.length * i) / n - 0.12, y0, 0.1),
          F.P((F.length * i) / n + 0.12, y0, 0.1),
          F.P((F.length * i) / n + 0.12, y1, 0.1),
          F.P((F.length * i) / n - 0.12, y1, 0.1),
          steel,
        );
  };
  const [n0, n1, s0] = [-41.5 + Z, -33 + Z, 4.2 + Z];
  strip([22.2, n0], [-40.3, n0], 29.8, 33, 14);
  strip([22.2, n1], [-40.3, n1], 34.6, 37.3, 14);
  strip([-40.3, n0], [-40.3, n1], 29.8, 33, 2);
  strip([-40.3, n1], [-40.3, -4 + Z], 29.8, 36.6, 7);
  strip([22.2, -4 + Z], [22.2, n1], 29.8, 36.6, 7);
  strip([22.2, n1], [22.2, n0], 29.8, 33, 2);
  strip([-40.3, s0], [22.2, s0], 30.4, 33, 14);
}

// ---- Concourse and the free-standing curved wall ------------------------------------------------
/** The same line with `n` equal steps. */
function even(line, n) {
  const sum = [0];
  for (let i = 1; i < line.length; i++)
    sum.push(sum[i - 1] + Math.hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1]));
  return Array.from({ length: n + 1 }, (_, k) => {
    const s = (sum.at(-1) * k) / n;
    let i = 0;
    while (i + 2 < line.length && sum[i + 1] < s) i++;
    const t = (s - sum[i]) / (sum[i + 1] - sum[i]);
    return [
      line[i][0] + (line[i + 1][0] - line[i][0]) * t,
      line[i][1] + (line[i + 1][1] - line[i][1]) * t,
    ];
  });
}
const OUTER_LINE = shift([
  [-78, -18.6],
  [-75.6, -13],
  [-72, -7],
  [-68.7, -3.5],
  [-64.5, 1.3],
  [-59.8, 5.6],
  [-54.5, 10],
  [-48.4, 14.3],
  [-41, 18],
  [-33.5, 21],
  [-25.2, 23.3],
  [-18.7, 24.3],
  [-9, 25],
  [1.1, 24.3],
  [7.7, 23.3],
  [14, 21.5],
  [20.2, 18.4],
]);
const INNER_LINE = shift([
  [-73, -20.4],
  [-70.8, -15.6],
  [-67.8, -10],
  [-65, -6.2],
  [-61.4, -1.9],
  [-57, 2.3],
  [-51.8, 6.4],
  [-46.4, 10],
  [-39.2, 13.4],
  [-32, 16.3],
  [-24.2, 18.4],
  [-18.2, 19.4],
  [-9, 20],
  [0.4, 19.4],
  [6.6, 18.4],
  [12.7, 16.8],
  [18.6, 14.4],
]);
const [OUTER, INNER] = [even(OUTER_LINE, 22), even(INNER_LINE, 22)];
const PERIOD = 11.2;
/** Windows of one bay: tall ones between rows of small squares, counted down from the top level. */
function rows(
  u,
  pitch,
  y0,
  y1,
  { tall = 6.9, near = true, w = 0.58, small = 0.28, bars = [1, 3] } = {},
) {
  const list = [];
  for (let t = 79.3; t > y0; t -= PERIOD) {
    const head = Math.min(t - 11.4 + tall, y1 - 2.4),
      foot = Math.max(t - 11.4, y0 + 0.2);
    if (head - foot > 2.5)
      list.push({
        u,
        w: pitch * w,
        y: foot,
        h: head - foot,
        bars: near ? bars : [0, 0],
        bar: 0.06,
      });
    if (t - 2.1 < y1 - 1 && t - 3.5 > y0)
      for (const s of [-0.25, 0.25])
        list.push({ u: u + s * pitch, w: pitch * small, y: t - 3.5, h: 1.4 });
  }
  return list;
}
const along = (line, turn) =>
  line.slice(0, -1).map((p, i) => (turn ? [line[i + 1], p] : [p, line[i + 1]]));
function curvedWall(out, detail) {
  const put = (a, b, y0, k, n = 1) => {
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const list =
      !detail && k < 0
        ? []
        : Array.from({ length: n }, (_, i) =>
            rows((L * (i + 0.5)) / n, L / n, y0, 30, { near: k > 0 }),
          ).flat();
    wall(
      out,
      detail === 2 && k < 0 ? 1 : detail,
      'wall',
      a,
      b,
      G,
      30,
      sand,
      detail === 2 || (detail && k > 0) ? list : list.filter((o) => o.h > 2),
      { recess: 0.55 },
    );
  };
  // Side towards the plaza, seen up to the glass screen of the concourse.
  const cut = INNER.findIndex((p) => p[0] > -47);
  along(INNER.slice(1, cut + 1), true).forEach(([a, b]) => put(a, b, 0, 1));
  wall(out, detail, 'wall', INNER[1], INNER[0], G, 30, sand);
  // Side towards Hamilton Street.
  along(OUTER, false).forEach(([a, b]) => put(a, b, a[0] < -28 ? 13 : 0, -1));
  // Top: flat roof between two parapets.
  for (let i = 0; i + 1 < OUTER.length; i++) {
    const [a, b, c, d] = [OUTER[i], OUTER[i + 1], INNER[i + 1], INNER[i]];
    const at2 = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
    const v = ([x, z], y) => [x, y, z];
    if (!detail) {
      quad4(out, 'wall', v(a, 30), v(b, 30), v(c, 30), v(d, 30), sand);
      continue;
    }
    const [a1, b1, c1, d1] = [at2(a, d, 0.12), at2(b, c, 0.12), at2(c, b, 0.12), at2(d, a, 0.12)];
    quad4(out, 'wall', v(a, 30), v(b, 30), v(b1, 30), v(a1, 30), sand);
    quad4(out, 'wall', v(d1, 30), v(c1, 30), v(c, 30), v(d, 30), sand);
    quad4(out, 'wall', v(b1, 28.3), v(a1, 28.3), v(a1, 30), v(b1, 30), shade);
    quad4(out, 'wall', v(d1, 28.3), v(c1, 28.3), v(c1, 30), v(d1, 30), shade);
    if (i) quad4(out, 'gravel', v(a1, 28.3), v(b1, 28.3), v(c1, 28.3), v(d1, 28.3), roofing);
    if (i >= cut - 1) quad4(out, 'wall', v(c, 28.6), v(d, 28.6), v(d, 30), v(c, 30), sand);
  }
  wallTip(out, detail);
  if (detail === 2) {
    // The first bay behind the tip is open to the sky: its inner faces and the wall that closes it.
    const mid = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
    const face = (p, q, y0, y1) =>
      quad4(
        out,
        'wall',
        [p[0], y0, p[1]],
        [q[0], y0, q[1]],
        [q[0], y1, q[1]],
        [p[0], y1, p[1]],
        shade,
      );
    const [a0, a1, b0, b1] = [
      mid(OUTER[0], INNER[0], 0.12),
      mid(OUTER[1], INNER[1], 0.12),
      mid(INNER[0], OUTER[0], 0.12),
      mid(INNER[1], OUTER[1], 0.12),
    ];
    face(a1, a0, -3, 30);
    face(b0, b1, -3, 30);
    face(b1, a1, -3, 28.3);
  }
}
/** Open end of the wall at Robson Street: two posts with an arch in every tier. */
function wallTip(out, detail) {
  const F = wallFace(INNER[0], OUTER[0]),
    L = F.length,
    u = L / 2;
  const [w, y1] = [1.05, 30];
  if (detail < 2) {
    quad4(out, 'wall', F.P(0, G, 0), F.P(L, G, 0), F.P(L, y1, 0), F.P(0, y1, 0), sand);
    if (detail)
      for (const [y0, h] of [
        [-2, 10],
        [10.5, 7.4],
        [20.4, 6.9],
      ])
        quad4(
          out,
          'glass',
          F.P(w + 0.3, y0, 0.06),
          F.P(L - w - 0.3, y0, 0.06),
          F.P(L - w - 0.3, y0 + h, 0.06),
          F.P(w + 0.3, y0 + h, 0.06),
          shade,
        );
    return;
  }
  const holes = [
    [-2.4, 11],
    [10.5, 7.6],
    [20.4, 7.1],
  ].map(([y, h]) => openingRing({ u, w: L - 2 * w - 0.9, y, h, head: 'round', n: 10 }));
  panel(
    out,
    'wall',
    F,
    [
      [w, G],
      [L - w, G],
      [L - w, y1 - 0.8],
      [w, y1 - 0.8],
    ],
    holes,
    sand,
    -0.55,
  );
  for (const ring of holes)
    ring.forEach((p, i) => {
      const q = ring[(i + 1) % ring.length];
      quad4(
        out,
        'wall',
        F.P(p[0], p[1], -0.55),
        F.P(q[0], q[1], -0.55),
        F.P(q[0], q[1], -1.5),
        F.P(p[0], p[1], -1.5),
        shade,
      );
    });
  quad4(
    out,
    'wall',
    F.P(w, y1 - 0.8, -0.55),
    F.P(L - w, y1 - 0.8, -0.55),
    F.P(L - w, y1 - 0.8, -1.5),
    F.P(w, y1 - 0.8, -1.5),
    sand,
  );
  for (const [u0, u1] of [
    [0, w],
    [L - w, L],
  ]) {
    const f = (s, e, d, g) =>
      quad4(out, 'wall', F.P(s, G, d), F.P(e, G, g), F.P(e, y1, g), F.P(s, y1, d), sand);
    f(u0, u1, 0.25, 0.25);
    if (u0) f(u0, u0, -0.6, 0.25);
    else f(u1, u1, 0.25, -0.6);
    if (u0) f(L, L, 0.25, 0);
    else f(0, 0, 0, 0.25);
    quad4(
      out,
      'wall',
      F.P(u0, y1, 0.25),
      F.P(u1, y1, 0.25),
      F.P(u1, y1, -0.6),
      F.P(u0, y1, -0.6),
      sand,
    );
  }
}
/** Shallow glass ridges over the concourse, with glass screens at both ends. */
const lineAt = (line, x) => {
  const i = Math.max(
    0,
    line.findIndex((p, k) => k + 1 < line.length && x <= line[k + 1][0]),
  );
  const [p, q] = [line[i], line[i + 1]];
  return p[1] + ((q[1] - p[1]) * (x - p[0])) / (q[0] - p[0]);
};
const NEAR = shift([
  [-49.3, 8.5],
  [-44.9, 4.7],
  [-41.2, 1.9],
  [-40.2, 4.1],
  [22.2, 4.1],
  [23.2, 2.6],
  [26.5, 4.7],
  [30.2, 9.8],
]);
const FAR = [
  ...INNER_LINE.slice(6, 15),
  ...shift([
    [12.7, 16.8],
    [18.6, 14.6],
    [25, 13.2],
    [30.2, 9.9],
  ]),
];
function concourse(out, detail) {
  const xs = [-49.2, ...Array.from({ length: 16 }, (_, i) => -45.2 + i * 5), 30.15];
  const v = (x, z, y) => [x, y, z];
  if (!detail) {
    const ring = [...NEAR, ...FAR.slice().reverse()].filter(
      (p, i, list) => !i || Math.hypot(p[0] - list[i - 1][0], p[1] - list[i - 1][1]) > 0.3,
    );
    cap(out, 'glass', ring, 29.4, skylight);
  } else
    for (let i = 0; i + 1 < xs.length; i++) {
      const [a, c] = [xs[i], xs[i + 1]],
        m = (a + c) / 2;
      const z = (x) => [lineAt(NEAR, x), Math.max(lineAt(NEAR, x) + 0.05, lineAt(FAR, x))];
      const ridge = i && i + 2 < xs.length ? 29.9 : 29.2;
      for (const [p, q, yp, yq] of [
        [a, m, 29.2, ridge],
        [m, c, ridge, 29.2],
      ]) {
        const [p0, p1] = z(p),
          [q0, q1] = z(q);
        quad4(out, 'glass', v(p, p1, yp), v(q, q1, yq), v(q, q0, yq), v(p, p0, yp), skylight);
        if (detail === 2)
          for (const t of [0.2, 0.4, 0.6, 0.8]) {
            const [e, f] = [p0 + (p1 - p0) * t, q0 + (q1 - q0) * t];
            quad4(
              out,
              'trim',
              v(p, e + 0.07, yp + 0.06),
              v(q, f + 0.07, yq + 0.06),
              v(q, f - 0.07, yq + 0.06),
              v(p, e - 0.07, yp + 0.06),
              steel,
            );
          }
      }
      if (detail === 2) {
        const [m0, m1] = z(m);
        const y = ridge + 0.07;
        quad4(
          out,
          'trim',
          v(m - 0.12, m1, y),
          v(m + 0.12, m1, y),
          v(m + 0.12, m0, y),
          v(m - 0.12, m0, y),
          steel,
        );
      }
    }
  for (const [a, b] of [
    shift([
      [-44.8, 4.6],
      [-49.4, 8.6],
    ]),
    shift([
      [30.6, 9.9],
      [26.4, 4.6],
    ]),
  ]) {
    const F = wallFace(a, b);
    quad4(
      out,
      'glass',
      F.P(0, G, 0),
      F.P(F.length, G, 0),
      F.P(F.length, 29.3, 0),
      F.P(0, 29.3, 0),
      screen,
    );
    if (detail)
      for (let y = 3.2; y < 29.5; y += detail === 2 ? 1.85 : 5.55)
        quad4(
          out,
          'trim',
          F.P(0, y, 0.12),
          F.P(F.length, y, 0.12),
          F.P(F.length, y + 0.22, 0.12),
          F.P(0, y + 0.22, 0.12),
          steel,
        );
    if (detail === 2)
      for (const t of [0.33, 0.67])
        quad4(
          out,
          'trim',
          F.P(F.length * t - 0.08, 0, 0.07),
          F.P(F.length * t + 0.08, 0, 0.07),
          F.P(F.length * t + 0.08, 29.4, 0.07),
          F.P(F.length * t - 0.08, 29.4, 0.07),
          steel,
        );
  }
}

// ---- Planted terraces towards Hamilton and Robson Streets, and the plaza steps ------------------
const TERRACES = [
  [
    12.8,
    [
      [-73.5, -11],
      [-75, -7],
      [-73.6, -5.5],
      [-76.5, -3],
      [-75.5, 1.5],
      [-72.6, 3],
      [-73, 6],
      [-69.5, 8.4],
      [-66, 9.6],
      [-62.6, 13.4],
      [-59.4, 14.7],
      [-56.4, 17.6],
      [-53.4, 18.8],
      [-49, 22],
      [-48.4, 24.6],
      [-42.6, 24.6],
      [-40.8, 20.6],
      [-41, 16.5],
      [-55, 9],
      [-66, -2],
    ],
  ],
  [
    9,
    [
      [-76, -11.5],
      [-77.6, -8.6],
      [-75, -6],
      [-76, 3],
      [-75, 6.8],
      [-71.6, 9.4],
      [-68, 12.4],
      [-65.4, 13],
      [-61.6, 17.2],
      [-58.8, 18.4],
      [-55.4, 21.4],
      [-52.6, 22],
      [-49.4, 25.2],
      [-32.4, 25],
      [-30.4, 25.2],
      [-27.4, 24.8],
      [-27.4, 21],
      [-41, 17],
      [-55, 9],
      [-66, -2],
      [-73, -11],
    ],
  ],
  [
    5,
    [
      [-75.6, 4],
      [-76.4, 9.8],
      [-74.4, 9.8],
      [-70, 13.6],
      [-68.6, 13.2],
      [-65.2, 16.2],
      [-64.6, 20.4],
      [-60.4, 21.4],
      [-57, 24.2],
      [-54, 25.3],
      [-33.6, 25.4],
      [-33.6, 22],
      [-55, 9],
      [-70, 3],
    ],
  ],
  [
    1.2,
    [
      [-76.2, 8],
      [-78, 11.4],
      [-71.6, 15.4],
      [-69.4, 13.6],
      [-65.6, 18],
      [-67.6, 20.8],
      [-61, 24.6],
      [-55, 25.6],
      [-55, 15],
      [-68, 6],
    ],
  ],
];
function terraces(out, detail) {
  for (const [y, ring] of TERRACES.slice(0, detail ? 4 : 2)) {
    const r = shift(ring);
    prism(out, 'wall', r, G, y, sand, { roof: 'plants', roofPaint: hedge });
  }
}
const FOOT = shift([
  [-77.2, -14.4],
  [-73.8, -18],
  [-70.8, -22],
  [-68.5, -26],
  [-67.8, -30],
  [-68, -34],
  [-69, -38],
  [-71.2, -42],
  [-74, -47],
]);
const HEAD = shift([
  [-71.6, -14.4],
  [-67.4, -18],
  [-65.2, -22],
  [-63.9, -26],
  [-63.4, -30],
  [-63.6, -34],
  [-64.8, -38],
  [-66.6, -42],
  [-69, -46.4],
]);
function steps(out, detail) {
  const n = detail === 2 ? 9 : detail ? 3 : 1,
    lo = -2.2,
    top = 0.05;
  const L = (t) =>
    FOOT.map((p, i) => [p[0] + (HEAD[i][0] - p[0]) * t, p[1] + (HEAD[i][1] - p[1]) * t]);
  const v = ([x, z], y) => [x, y, z];
  for (let k = 0; k < n; k++) {
    const [a, b] = [L(k / n), L((k + 1) / n)],
      y = lo + ((top - lo) * (k + 1)) / n,
      y0 = k ? lo + ((top - lo) * k) / n : G;
    for (let i = 0; i + 1 < a.length; i++) {
      quad4(out, 'base', v(a[i + 1], y0), v(a[i], y0), v(a[i], y), v(a[i + 1], y), shade);
      quad4(out, 'base', v(a[i], y), v(b[i], y), v(b[i + 1], y), v(a[i + 1], y), paving);
    }
  }
  // Plaza between the steps, the ring and the curved wall.
  const west = Array.from({ length: 6 }, (_, i) => at(148 + i * 11, 0.3));
  cap(
    out,
    'base',
    [
      ...HEAD,
      ...west.slice().reverse(),
      ...shift([
        [-48.6, 9],
        [-52, 6.4],
        [-57.2, 2.3],
        [-61.6, -1.9],
        [-65.2, -6.2],
        [-68, -10],
        [-70.9, -15],
      ]),
    ],
    top,
    paving,
  );
  const h = HEAD.at(-1),
    f = FOOT.at(-1),
    edge = west.at(-1);
  quad4(out, 'base', v(edge, G), v(h, G), v(h, top), v(edge, top), shade);
  quad4(out, 'base', v(h, G), v(f, G), v(f, lo), v(h, top), shade);
}

// ---- Office tower -------------------------------------------------------------------------------
const CURVE = shift([
  [56.8, -20],
  [55.6, -17],
  [54.2, -13.8],
  [51.8, -10.8],
  [48.8, -7.8],
  [45.6, -4.6],
  [43.2, -1.6],
  [40.5, 1.5],
  [37.3, 4.4],
  [33.6, 7],
  [30, 9.9],
  [27, 11.6],
  [25, 13],
]);
const CUM = CURVE.reduce(
  (list, p, i) => [
    ...list,
    i ? list[i - 1] + Math.hypot(p[0] - CURVE[i - 1][0], p[1] - CURVE[i - 1][1]) : 0,
  ],
  [],
);
function onCurve(s) {
  let i = 0;
  while (i + 2 < CUM.length && CUM[i + 1] < s) i++;
  const t = (s - CUM[i]) / (CUM[i + 1] - CUM[i]);
  return [
    CURVE[i][0] + (CURVE[i + 1][0] - CURVE[i][0]) * t,
    CURVE[i][1] + (CURVE[i + 1][1] - CURVE[i][1]) * t,
  ];
}
const END = CUM.at(-1),
  STEP = 15.7;
const [NORTH, CRESCENT, CORE, STAIR, NOTCH, SMALL] = [68.4, 79.3, 84.8, 84.3, 75.2, 57.1];
/** Straight tower wall with `n` columns of windows; back walls keep their panes on the surface. */
function towerWall(out, detail, a, b, y0, y1, n, options = {}) {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]),
    { flush = false, m = 0.5 } = options;
  const p = (L - 2 * m) / n;
  const list = Array.from({ length: n }, (_, i) => {
    const u = m + p * (i + 0.5),
      own = [];
    for (let t = CRESCENT; t > y0; t -= PERIOD) {
      const foot = Math.max(t - 11.4, y0 + 0.2),
        head = t - 6;
      if (head < y1 - 1.5 && head - foot > 2)
        own.push({ u, w: 1.55, y: foot, h: head - foot, bars: [0, 1], bar: 0.12, barTint: sand });
      if (t - 2.1 < y1 - 1.5 && t - 3.6 > y0) own.push({ u, w: 1.45, y: t - 3.6, h: 1.5 });
    }
    return own;
  }).flat();
  const shown =
    detail === 2 || (detail && !flush) ? list : detail || !flush ? list.filter((o) => o.h > 2) : [];
  wall(
    out,
    flush && detail === 2 ? 1 : detail,
    'wall',
    a,
    b,
    y0 > 1 ? y0 : G,
    y1,
    !detail && flush ? mix(sand, glass, 0.2) : sand,
    shown,
    { recess: 0.6 },
  );
}
function tower(out, detail) {
  const S = (x, z) => [x, z + Z];
  // Concave face towards the library: three lower bays, six high ones.
  const bay = (s0, s1, y1, n) => {
    const [a, b] = [onCurve(s0), onCurve(s1)],
      L = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const list = Array.from({ length: n }, (_, i) =>
      rows((L * (i + 0.5)) / n, L / n, 0, y1, {}),
    ).flat();
    wall(out, detail, 'wall', a, b, G, y1, sand, detail ? list : list.filter((o) => o.h > 2), {
      recess: 0.6,
    });
  };
  if (detail) {
    const [p, q] = [(STEP - 1.2) / 3, (END - STEP) / 6];
    wall(out, detail, 'wall', onCurve(0), onCurve(1.2), G, NORTH, sand);
    for (let i = 0; i < 3; i++) bay(1.2 + i * p, 1.2 + (i + 1) * p, NORTH, 1);
    for (let i = 0; i < 6; i++) bay(STEP + i * q, STEP + (i + 1) * q, CRESCENT, 1);
  } else {
    bay(0, STEP, NORTH, 3);
    bay(STEP, (STEP + END) / 2, CRESCENT, 3);
    bay((STEP + END) / 2, END, CRESCENT, 3);
  }
  const curve = (s0, s1, n) =>
    Array.from({ length: n + 1 }, (_, i) => onCurve(s0 + ((s1 - s0) * i) / n));
  const k = detail ? 1 : 0;
  // Roofs of the curved parts, stepping up by one window group.
  const low = [...curve(0, STEP, k ? 3 : 1), S(48.6, -4.4), S(60.5, -4.4), S(60.5, -16.4)];
  const high = [
    ...curve(STEP, END, k ? 6 : 2),
    S(27.4, 15.5),
    S(27.4, 17.6),
    S(41.8, 17.6),
    S(41.8, 7),
    S(49.4, 7),
    S(49.4, -0.8),
    S(69.4, -0.8),
    S(69.4, -4.4),
    S(48.6, -4.4),
  ];
  crown(out, detail, low, NORTH);
  crown(out, detail, high, CRESCENT);
  const plain = (a, b, y0, y1) => wall(out, detail, 'wall', a, b, y0, y1, sand);
  plain(S(48.6, -4.4), onCurve(STEP), NORTH - 2, CRESCENT);
  plain(S(60.4, -4.4), S(48.6, -4.4), NORTH - 2, CRESCENT);
  // North pier with one tall arched window in each group.
  const arches = [];
  for (let t = NORTH - 0.3; t > 5; t -= PERIOD)
    arches.push({
      u: 2.6,
      w: 2.5,
      y: Math.max(0.3, t - 11.1),
      h: t - 2.2 - Math.max(0.3, t - 11.1),
      head: 'round',
      bars: [1, 5],
      bar: 0.05,
    });
  archWall(out, detail, 'wall', S(60.5, -16.4), CURVE[0], G, NORTH, sand, arches, {
    recess: 0.7,
    tint: glass,
  });
  // Stair towers and the core behind.
  const stair = [60.3, -16.4 + Z, 71, -4 + Z];
  towerWall(out, detail, [stair[2], stair[1]], [stair[0], stair[1]], 0, STAIR, 4, { m: 0 });
  towerWall(out, detail, [stair[2], stair[3]], [stair[2], stair[1]], 0, STAIR, 4, { flush: true });
  plain([stair[0], stair[3]], [stair[2], stair[3]], NORTH, STAIR);
  plain([stair[0], stair[1]], [stair[0], stair[3]], G, STAIR);
  crown(out, detail, rect(...stair), STAIR, 79.2);
  plain(S(69.4, -0.8), S(69.4, -4.4), G, CRESCENT);
  // Side walls of the slot between the stair tower and the core.
  plain(S(71, -0.8), S(69.4, -0.8), G, CRESCENT - 1);
  plain(S(69.4, -4), S(71, -4), G, NORTH);
  const back = [27.3, 17.6 + Z, 39.8, 27 + Z];
  towerWall(out, detail, [back[0], back[3]], [back[2], back[3]], 0, STAIR, 4, { flush: true });
  towerWall(out, detail, [back[0], back[1]], [back[0], back[3]], 0, STAIR, 3, { flush: true });
  plain([back[2], back[3]], [back[2], back[1]], G, STAIR);
  plain([back[2], back[1]], [back[0], back[1]], CRESCENT - 1, STAIR);
  crown(out, detail, rect(...back), STAIR, 79.2);
  plain(S(39.8, 26.2), S(41.8, 26.2), G, CRESCENT);
  cap(
    out,
    'gravel',
    shift([
      [39.8, 17.6],
      [39.8, 26.2],
      [41.8, 26.2],
      [41.8, 17.6],
    ]),
    CRESCENT,
    roofing,
  );
  const core = shift([
    [49.4, -0.8],
    [71, -0.8],
    [71, 12],
    [65, 12],
    [56, 21],
    [56, 27],
    [41.8, 27],
    [41.8, 7],
    [49.4, 7],
  ]);
  crown(out, detail, core, CORE);
  plain(S(71, -0.8), S(49.4, -0.8), CRESCENT - 1, CORE);
  plain(S(49.4, -0.8), S(49.4, 7), CRESCENT - 1, CORE);
  plain(S(49.4, 7), S(41.8, 7), CRESCENT - 1, CORE);
  plain(S(41.8, 7), S(41.8, 26.2), CRESCENT - 1, CORE);
  plain(S(41.8, 26.2), S(41.8, 27), G, CORE);
  plain(S(65, 12), S(71, 12), NOTCH - 1, CORE);
  plain(S(56, 21), S(65, 12), NOTCH - 1, CORE);
  plain(S(56, 27), S(56, 21), NOTCH - 1, CORE);
  towerWall(out, detail, S(41.8, 27), S(56, 27), 0, CORE, 5, { flush: true });
  towerWall(out, detail, S(56, 27), S(71, 27), 0, NOTCH, 5, { flush: true });
  towerWall(out, detail, S(71, 27), S(71, 12), 0, NOTCH, 5, { flush: true });
  towerWall(out, detail, S(71, 12), S(71, -0.8), 0, CORE, 4, { flush: true });
  crown(
    out,
    detail,
    shift([
      [71, 12],
      [71, 27],
      [56, 27],
      [56, 21],
      [65, 12],
    ]),
    NOTCH,
  );
  // Low corner block beside the concourse.
  const F = [S(25, 13), S(18.6, 16.6)];
  const L = Math.hypot(F[1][0] - F[0][0], F[1][1] - F[0][1]);
  const own = rows(L / 2, 5.4, 0, SMALL, {});
  wall(out, detail, 'wall', ...F, G, SMALL, sand, detail ? own : own.filter((o) => o.h > 2), {
    recess: 0.6,
  });
  plain(S(18.6, 16.6), S(20.6, 19), G, SMALL);
  plain(S(20.6, 19), S(27.4, 17.6), G, SMALL);
  plain(S(25, 13), S(27.4, 15.5), SMALL - 1, CRESCENT);
  plain(S(27.4, 15.5), S(27.4, 17.6), SMALL - 1, CRESCENT);
  crown(
    out,
    detail,
    shift([
      [18.6, 16.6],
      [20.6, 19],
      [27.4, 17.6],
      [27.4, 15.5],
      [25, 13],
    ]),
    SMALL,
  );
}
/** Flat roof a little below its walls: coping, inner faces and roof. */
function crown(out, detail, ring, y1, roofY = y1 - 0.7, t = 0.45) {
  if (detail < 2) return cap(out, 'gravel', ring, detail ? y1 : y1, roofing);
  const r = outwardRing(ring),
    n = r.length;
  const inner = r.map((p, i) => {
    const [a, b] = [r[(i + n - 1) % n], r[(i + 1) % n]],
      u = [p[0] - a[0], p[1] - a[1]],
      v = [b[0] - p[0], b[1] - p[1]],
      lu = Math.hypot(...u),
      lv = Math.hypot(...v),
      N = [u[1] / lu + v[1] / lv, -(u[0] / lu + v[0] / lv)],
      d = Math.max(0.6, 1 + (u[0] * v[0] + u[1] * v[1]) / lu / lv);
    return [p[0] + (t * N[0]) / d, p[1] + (t * N[1]) / d];
  });
  r.forEach((p, i) => {
    const k = (i + 1) % n;
    quad4(
      out,
      'wall',
      [p[0], y1, p[1]],
      [r[k][0], y1, r[k][1]],
      [inner[k][0], y1, inner[k][1]],
      [inner[i][0], y1, inner[i][1]],
      sand,
    );
    quad4(
      out,
      'wall',
      [inner[k][0], roofY, inner[k][1]],
      [inner[i][0], roofY, inner[i][1]],
      [inner[i][0], y1, inner[i][1]],
      [inner[k][0], y1, inner[k][1]],
      shade,
    );
  });
  cap(out, 'gravel', inner, roofY, roofing);
}

function build(out, detail) {
  ring(out, detail);
  library(out, detail);
  curvedWall(out, detail);
  concourse(out, detail);
  terraces(out, detail);
  steps(out, detail);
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
