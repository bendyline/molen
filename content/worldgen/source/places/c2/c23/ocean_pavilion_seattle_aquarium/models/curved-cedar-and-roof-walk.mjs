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
  cedar: { slot: 'wall', localRef: 'palette:#ffffff', roughness: 0.86 },
  ribbed: { slot: 'wall', graph: 'metal_corrugated', roughness: 0.6 },
  concrete: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.92 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.55 },
  deck: { slot: 'roof', graph: 'concrete_plain', roughness: 0.92 },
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

// Meters. Local +X looks south-southeast (the glass front with the letters), +Z looks to the
// waterfront and -Z to Elliott Way. Level 0 is the plaza before the entrance.
const cedar = rgb('cf9d75'),
  cedarDeep = rgb('ad7650'),
  gap = rgb('3f2a1f'),
  metal = rgb('545b63'),
  metalLit = rgb('626971'),
  concrete = rgb('a9a69f'),
  concreteLow = rgb('8c8a84'),
  paving = rgb('bdbab3'),
  steel = rgb('4b545c'),
  soffit = rgb('1d2024'),
  glass = rgb('6c8fa5'),
  glassDark = rgb('2f3f48'),
  frosted = rgb('b7ad83'),
  frame = rgb('394149'),
  rail = rgb('b9bdbe'),
  oak = rgb('8a5a3c'),
  green = rgb('6f7a49'),
  plant = rgb('c9c6bd'),
  unit = rgb('26292d'),
  letter = rgb('eef0f0');
const G = -3,
  T = 14.14,
  W = 13.8;

const ramp1 = (table, v) => {
  if (v <= table[0][0]) return table[0][1];
  for (let i = 1; i < table.length; i++) {
    const [[a, p], [b, q]] = [table[i - 1], table[i]];
    if (v <= b) return p + ((q - p) * (v - a)) / (b - a);
  }
  return table[table.length - 1][1];
};
const put = (out, slot, F, u0, u1, v0, v1, d, paint) =>
  quad4(out, slot, F.P(u0, v0, d), F.P(u1, v0, d), F.P(u1, v1, d), F.P(u0, v1, d), paint);
/** Quad that may shrink to a triangle or to nothing at one of its upright ends. */
function sheet(out, slot, a, b, c, d, paint) {
  const near = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]) < 0.012;
  const [left, right] = [near(a, d), near(b, c)];
  if (left && right) return;
  if (left) tri(out, slot, a, b, c, paint);
  else if (right) tri(out, slot, a, b, d, paint);
  else quad4(out, slot, a, b, c, d, paint);
}

// ---- Curved west side ----------------------------------------------------------------------------
// From the bridge at the north end round to the glass front; `s` is measured from the front.
const WEST = [
  [-35.8, -5.1],
  [-32.4, 2.5],
  [-29.1, 10],
  [-26.5, 13.4],
  [-24, 15.7],
  [-20.3, 18.2],
  [-15.6, 19.7],
  [-10.5, 20],
  [-5.4, 19.6],
  [3.9, 17.1],
  [13.2, 14.7],
  [23.8, 11.6],
  [34.4, 8.5],
];
const LENGTH = 85.1;
/** Top of the slats and level of the walk behind them. */
const slatTop = (s) =>
  ramp1(
    [
      [0, 14.34],
      [36, 12.45],
      [79, 10.8],
      [81, 10.5],
    ],
    s,
  );
const walk = (s) =>
  ramp1(
    [
      [0, T],
      [36, 12.25],
      [81, 10.5],
    ],
    s,
  );
/** Outer stair that climbs along the wall from the plaza to the bridge. */
const STAIR = [
  [41, 0],
  [53, 4.2],
  [57, 4.2],
  [68, 7.6],
  [71, 7.6],
  [81, 10.4],
];
const stair = (s) => ramp1(STAIR, s);
const slatFoot = (s) =>
  s > 80.9
    ? 10.5
    : Math.max(
        ramp1(
          [
            [0, 5.26],
            [15, 4.34],
            [25, 3.95],
            [34, 3.86],
          ],
          s,
        ),
        s > 45 ? stair(s) - 0.05 : 0,
      );
const terrace = (x) => Math.max(10.5, Math.min(T, T + 0.1138 * x));

function curve(detail) {
  let p = tier(
    detail,
    WEST.filter((_, i) => i % 2 === 0),
    WEST,
    WEST,
  );
  if (detail === 2) {
    // Cut the corners once, so that the mapped corners read as a curve.
    const q = [p[0]];
    for (let i = 1; i + 1 < p.length; i++) {
      const [a, b, c] = [p[i - 1], p[i], p[i + 1]];
      q.push(mix(b, a, 0.22), mix(b, c, 0.22));
    }
    p = [...q, p[p.length - 1]];
  }
  const run = p.slice(1).map((b, i) => Math.hypot(b[0] - p[i][0], b[1] - p[i][1]));
  const total = run.reduce((a, b) => a + b, 0);
  const s = p.map((_, i) => run.slice(i).reduce((a, b) => a + b, 0) * (LENGTH / total));
  const n = p.map((_, i) => {
    const [a, b] = [p[Math.max(0, i - 1)], p[Math.min(p.length - 1, i + 1)]];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l];
  });
  const C = { p, s, n };
  // Stations where the stair, the soffit or the curb changes.
  for (const at of tier(
    detail,
    [47, 81],
    [41, 47, 49, 53, 57, 66, 81],
    [36, 41, 47, 49, 53, 57, 66, 81],
  )) {
    const i = C.s.findIndex((v) => v < at - 0.4);
    if (i < 1 || C.s[i - 1] < at + 0.4) continue;
    const t = (C.s[i - 1] - at) / (C.s[i - 1] - C.s[i]);
    C.p.splice(i, 0, mix(C.p[i - 1], C.p[i], t));
    C.n.splice(i, 0, mix(C.n[i - 1], C.n[i], t));
    C.s.splice(i, 0, at);
  }
  return C;
}
/** Place on the curve at distance s, d meters outside it, at height y. */
function place(C, s, d, y) {
  let i = 1;
  while (i < C.p.length - 1 && C.s[i] > s) i++;
  const t = Math.min(1, Math.max(0, (C.s[i - 1] - s) / (C.s[i - 1] - C.s[i])));
  const [p, n] = [mix(C.p[i - 1], C.p[i], t), mix(C.n[i - 1], C.n[i], t)];
  return [p[0] + n[0] * d, y, p[1] + n[1] * d];
}
const spot = (C, i, d, y) => [C.p[i][0] + C.n[i][0] * d, y, C.p[i][1] + C.n[i][1] * d];
/** Band along the curve between two (offset, height) rules; it faces outward or, if flat, up. */
function band(out, slot, C, low, high, paint, { from = 0, to = 99, flip = false } = {}) {
  for (let i = 0; i + 1 < C.p.length; i++) {
    if (C.s[i] > to + 0.6 || C.s[i + 1] < from - 0.6) continue;
    const at = (k, rule) => spot(C, k, ...rule(C.s[k]));
    const q = [at(i, low), at(i + 1, low), at(i + 1, high), at(i, high)];
    if (flip) sheet(out, slot, q[1], q[0], q[3], q[2], paint);
    else sheet(out, slot, ...q, paint);
  }
}
function slats(out, detail, C) {
  // Boards of cedar before a dark ground.
  band(
    out,
    'cedar',
    C,
    (s) => [detail === 2 ? -0.1 : 0, Math.min(slatFoot(s), slatTop(s))],
    (s) => [detail === 2 ? -0.1 : 0, slatTop(s)],
    detail === 2 ? gap : mix(cedar, cedarDeep, 0.35),
  );
  const pitch = tier(detail, 0, 0.9, 0.2),
    high = tier(detail, 0, 0.22, 0.14);
  if (detail)
    for (let i = 0; i + 1 < C.p.length; i++) {
      const [s0, s1] = [C.s[i], C.s[i + 1]];
      for (let k = 0, y = 3.8; y < 14.4; k++, y += pitch) {
        const at = (s, v) => Math.min(Math.max(v, slatFoot(s)), Math.max(slatFoot(s), slatTop(s)));
        const [a, b, c, d] = [at(s0, y), at(s1, y), at(s1, y + high), at(s0, y + high)];
        if (d - a < 0.03 && c - b < 0.03) continue;
        const tone =
          detail === 2
            ? mix(cedar, cedarDeep, ((i * 7 + k * 5 + ((i * k) % 4) * 3) % 11) / 13)
            : cedarDeep;
        sheet(
          out,
          'cedar',
          spot(C, i, 0.05, a),
          spot(C, i + 1, 0.05, b),
          spot(C, i + 1, 0.05, c),
          spot(C, i, 0.05, d),
          tone,
        );
        if (detail === 2)
          quad4(
            out,
            'cedar',
            spot(C, i, -0.1, a),
            spot(C, i + 1, -0.1, b),
            spot(C, i + 1, 0.05, b),
            spot(C, i, 0.05, a),
            gap,
          );
        if (detail === 2)
          quad4(
            out,
            'cedar',
            spot(C, i, 0.05, d),
            spot(C, i + 1, 0.05, c),
            spot(C, i + 1, -0.1, c),
            spot(C, i, -0.1, d),
            tone,
          );
      }
    }
  if (detail === 2)
    for (let s = 2.4; s < 77; s += 2.45) {
      const [y0, y1] = [slatFoot(s), slatTop(s)];
      quad4(
        out,
        'cedar',
        place(C, s + 0.03, 0.09, y0),
        place(C, s - 0.03, 0.09, y0),
        place(C, s - 0.03, 0.09, y1),
        place(C, s + 0.03, 0.09, y1),
        gap,
      );
    }
  // Curb over the boards.
  band(
    out,
    'trim',
    C,
    (s) => [0.08, slatTop(s)],
    (s) => [-0.3, slatTop(s)],
    steel,
    { to: 81 },
  );
  band(
    out,
    'trim',
    C,
    (s) => [-0.3, walk(s)],
    (s) => [-0.3, slatTop(s)],
    steel,
    { to: 81, flip: true },
  );
  // End of the wall beside the glass front.
  const e = C.p.length - 1;
  quad4(
    out,
    'cedar',
    spot(C, e, 0.08, 5.26),
    spot(C, e, -0.3, 5.26),
    spot(C, e, -0.3, 14.34),
    spot(C, e, 0.08, 14.34),
    gap,
  );
}
/** Slender railing through points on the floor, seen from both sides. */
function railing(out, detail, line, { top = rail, post = 1.9 } = {}) {
  if (!detail) return;
  const strip = (a, b, y0, y1, paint) => {
    const q = [
      [a[0], a[1] + y0, a[2]],
      [b[0], b[1] + y0, b[2]],
      [b[0], b[1] + y1, b[2]],
      [a[0], a[1] + y1, a[2]],
    ];
    const l = Math.hypot(b[0] - a[0], b[2] - a[2]),
      off = ([x, y, z]) => [x + ((b[2] - a[2]) / l) * 0.04, y, z - ((b[0] - a[0]) / l) * 0.04];
    quad4(out, 'trim', ...q, paint);
    quad4(out, 'trim', ...[q[1], q[0], q[3], q[2]].map(off), paint);
  };
  for (let i = 0; i + 1 < line.length; i++) {
    const [a, b] = [line[i], line[i + 1]];
    strip(a, b, 1, 1.1, top);
    if (detail < 2) continue;
    strip(a, b, 0.5, 0.55, rail);
    const l = Math.hypot(b[0] - a[0], b[2] - a[2]),
      n = Math.max(1, Math.round(l / post));
    for (let k = 0; k < n; k++) {
      const p = mix(a, b, k / n),
        q = mix(a, b, k / n + 0.07 / l);
      strip(p, q, 0, 1, rail);
    }
  }
}

// ---- Roof walks and planting ---------------------------------------------------------------------
const YARD = [
  [-28.4, -12.5],
  [-10, -4.4],
  [34.84, -4.4],
];
const INNER = -4.2;
function roof(out, detail, C) {
  const last = C.p.length - 1;
  const rim = C.p.map((_, i) =>
    i === last ? [34.55, 4.2] : [C.p[i][0] + C.n[i][0] * INNER, C.p[i][1] + C.n[i][1] * INNER],
  );
  const [x0, x1] = [rim[0][0], rim[last][0]];
  const back = rim.map(([x], i) => {
    const at = i === last ? 34.84 : -28.4 + ((x - x0) / (x1 - x0)) * (34.84 + 28.4);
    return [at, ramp1(YARD, at)];
  });
  // The terrace is level in the south and falls towards the bridge from x = 0 on.
  const k = rim.findIndex(([x]) => x > 0),
    fold = mix(rim[k - 1], rim[k], -rim[k - 1][0] / (rim[k][0] - rim[k - 1][0]));
  cap(
    out,
    'deck',
    [...rim.slice(0, k), fold, [0, -4.4], [-10, -4.4], [-28.4, -12.5]],
    (x) => terrace(x),
    paving,
  );
  cap(out, 'deck', [fold, ...rim.slice(k), [34.84, -4.4], [0, -4.4]], T, paving);
  for (let i = 0; i < last; i++) {
    const y = [walk(C.s[i]), walk(C.s[i + 1])],
      t = [terrace(rim[i][0]), terrace(rim[i + 1][0])];
    const edge = (k, d) => (k === last ? spot(C, k, 0, 0) : spot(C, k, d, 0));
    const [a, b] = [edge(i, C.s[i] > 80.5 ? 0 : -0.3), edge(i + 1, C.s[i + 1] > 80.5 ? 0 : -0.3)];
    quad4(
      out,
      'deck',
      [a[0], y[0], a[2]],
      [b[0], y[1], b[2]],
      [rim[i + 1][0], y[1], rim[i + 1][1]],
      [rim[i][0], y[0], rim[i][1]],
      paving,
    );
    // Retaining wall with a planted bed between the walk and the terrace.
    const step = [t[0] - y[0], t[1] - y[1]];
    if (step[0] < 0.12 && step[1] < 0.12) continue;
    const top = (k) => t[k] + (step[k] < 0.12 ? 0 : 0.45);
    const bed = (k) =>
      mix(
        rim[i + k],
        back[i + k],
        1.6 / Math.hypot(back[i + k][0] - rim[i + k][0], back[i + k][1] - rim[i + k][1]),
      );
    const [r0, r1, b0, b1] = [rim[i], rim[i + 1], bed(0), bed(1)];
    sheet(
      out,
      'concrete',
      [r0[0], y[0], r0[1]],
      [r1[0], y[1], r1[1]],
      [r1[0], top(1), r1[1]],
      [r0[0], top(0), r0[1]],
      concrete,
    );
    quad4(
      out,
      'deck',
      [r0[0], top(0), r0[1]],
      [r1[0], top(1), r1[1]],
      [b1[0], top(1), b1[1]],
      [b0[0], top(0), b0[1]],
      green,
    );
    sheet(
      out,
      'concrete',
      [b1[0], t[1], b1[1]],
      [b0[0], t[0], b0[1]],
      [b0[0], top(0), b0[1]],
      [b1[0], top(1), b1[1]],
      concrete,
    );
  }
  // Landing at the bridge and the planted corner beside it.
  const north = (x) => Math.max(10.5, terrace(x));
  cap(
    out,
    'deck',
    [C.p[0], [-35, -6.4], [-34.5, -7.1], [-32.7, -8.8], [-29.9, -11.2], [-28.4, -12.5], rim[0]],
    north,
    paving,
  );
  const corner = [
    [-28.4, -12.5],
    [-27.7, -12.8],
    [-22.7, -14],
    [-16, -14],
    [-16, -7.041],
  ];
  cap(out, 'deck', corner, (x) => terrace(x), green);
  // Strip behind the glass front, over the notch with the open stair.
  cap(
    out,
    'deck',
    [
      [25.6, -4.4],
      [34.84, -4.4],
      [34.9, -6.1],
      [26.9, -6.3],
      [27.2, -13.9],
      [25.6, -13.9],
    ],
    T,
    paving,
  );
  // Yard with the machines, behind a planted wall.
  const F = wallFace([-16, -4.4], [25.6, -4.4]);
  const bays = tier(detail, 2, 4, 4);
  for (let i = 0; i < bays; i++) {
    const [u0, u1] = [(F.length * i) / bays, (F.length * (i + 1)) / bays],
      foot = (u) => terrace(u - 16) - 0.7;
    quad4(
      out,
      'concrete',
      F.P(u0, foot(u0), 0),
      F.P(u1, foot(u1), 0),
      F.P(u1, 14.6, 0),
      F.P(u0, 14.6, 0),
      concrete,
    );
  }
  cap(out, 'deck', rect(-16, -5.8, 25.6, -4.4), 14.6, green);
  put(out, 'concrete', wallFace([25.6, -5.8], [-16, -5.8]), 0, 41.6, W, 14.6, 0, concrete);
  put(out, 'concrete', wallFace([25.6, -4.4], [25.6, -5.8]), 0, 1.4, T, 14.6, 0, concrete);
  put(out, 'concrete', wallFace([-16, -14], [-16, -4.4]), 0, 9.6, 11.6, 14.6, 0, concrete);
  put(out, 'concrete', wallFace([-15.8, -5.8], [-15.8, -14]), 0, 8.2, W, 14.6, 0, concrete);
  cap(out, 'deck', rect(-16, -14, -15.8, -5.8), 14.6, concrete);
  put(out, 'concrete', wallFace([-15.8, -14], [-16, -14]), 0, 0.2, W, 14.6, 0, concrete);
  cap(out, 'deck', rect(-15.8, -14, 25.6, -5.8), W, plant);
  put(out, 'concrete', wallFace([25.6, -13.9], [25.6, -5.8]), 0, 8.1, W, T, 0, concrete);
}
function machines(out, detail) {
  const low = W - 0.1;
  const louvers = (F, u0, u1, y0, y1, n, paint) => {
    put(out, 'trim', F, u0, u1, y0, y1, 0.05, mix(paint, unit, 0.7));
    if (detail === 2)
      for (let i = 0; i < n; i++)
        put(
          out,
          'trim',
          F,
          u0,
          u1,
          y0 + ((y1 - y0) * (i + 0.45)) / n,
          y0 + ((y1 - y0) * (i + 1)) / n,
          0.1,
          paint,
        );
  };
  block(out, 'trim', [-12, -9.2, 24, -6.4], low, 18.1, mix(plant, rail, 0.5), {
    roof: 'deck',
    roofPaint: rgb('d6d6d2'),
  });
  block(out, 'trim', [-15.6, -12.6, -6.4, -9.3], low, 18.25, rgb('8f9490'), {
    roof: 'deck',
    roofPaint: plant,
  });
  if (!detail) {
    block(out, 'trim', [0.2, -12.8, 16.9, -9.9], low, 17.2, unit, { roofPaint: plant });
    return;
  }
  const B = wallFace([-6.4, -12.6], [-15.6, -12.6]);
  louvers(B, 4.2, 8.2, 15, 17.8, 6, rgb('8f9490'));
  put(out, 'trim', B, 1.4, 2.8, 14.2, 16.9, 0.05, rgb('7d827f'));
  const S = wallFace([24, -9.2], [-12, -9.2]);
  louvers(S, 27.5, 30.2, 15.3, 17.7, 6, plant);
  block(out, 'trim', [17.5, -12.8, 25.2, -9.9], low, 16, rgb('c3b69f'));
  block(out, 'trim', [-5.9, -13, -1, -9.9], low, 16.5, rail);
  if (detail === 2) louvers(wallFace([-1, -13], [-5.9, -13]), 0.05, 4.85, 14, 16.4, 9, rail);
  for (const [x0, x1, n] of [
    [7.9, 16.8, 4],
    [0.2, 6.9, 3],
  ]) {
    block(out, 'trim', [x0, -12.8, x1, -9.9], 15.6, 17.2, unit, { roofPaint: plant, bottom: true });
    block(out, 'trim', [x0 + 0.1, -12.5, x1 - 0.1, -10.2], low, 15.6, mix(unit, rail, 0.12), {
      top: false,
    });
    const F = wallFace([x1, -12.8], [x0, -12.8]);
    if (detail < 2) continue;
    put(out, 'trim', F, 0, F.length, 15.5, 15.72, 0.05, rail);
    put(out, 'trim', F, 0, F.length, 17.1, 17.25, 0.05, rail);
    put(out, 'trim', F, 0, F.length, 14, 14.2, 0.05, rail);
    for (let i = 0; i <= n; i++) {
      const u = Math.min(F.length - 0.05, Math.max(0.05, (F.length * i) / n));
      put(out, 'trim', F, u - 0.05, u + 0.05, low, 17.2, 0.08, rail);
      for (const e of [-1, 1]) {
        const v = u + (e * F.length * 0.42) / n;
        if (v < 0 || v > F.length) continue;
        const [p, q] = [F.P(u, 15.5, 0.06), F.P(v, 14.1, 0.06)];
        beam(out, 'trim', p, q, 0.07, 0.07, rail);
      }
    }
  }
  const N = -13.75;
  railing(
    out,
    detail,
    [
      [25.6, W, N],
      [-15.8, W, N],
    ],
    { post: 2.6 },
  );
}
function masts(out, detail) {
  for (const [x, z] of [
    [27, -3.3],
    [12.3, -1.2],
    [-2, -1.6],
  ]) {
    const y = terrace(x);
    beam(out, 'trim', [x, y - 0.1, z], [x, 21.4, z], 0.16, 0.16, frame);
    if (detail < 2) continue;
    beam(out, 'trim', [x - 0.75, 20.5, z - 0.2], [x + 0.75, 21.3, z + 0.2], 0.09, 0.14, frame);
    beam(out, 'trim', [x + 0.6, 19.6, z + 0.4], [x - 0.6, 20.4, z - 0.4], 0.09, 0.14, frame);
  }
}

// ---- Glass front, soffit and set-back ground floor -----------------------------------------------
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
  I: [[0.5, 0, 0.5, 1]],
  L: [
    [0, 0, 0, 1],
    [0, 0, 1, 0],
  ],
  M: [
    [0, 0, 0, 1],
    [0, 1, 0.5, 0.35],
    [0.5, 0.35, 1, 1],
    [1, 1, 1, 0],
  ],
  Q: [
    [0, 0, 0, 1],
    [0, 1, 1, 1],
    [1, 1, 1, 0],
    [1, 0, 0, 0],
    [0.6, 0.3, 1.05, -0.12],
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
    [0, 1, 0, 0.52],
    [0, 0.52, 1, 0.48],
    [1, 0.48, 1, 0],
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
};
/** Capital letters along a wall from u0, `pitch` meters apart. */
function write(out, F, text, u0, pitch, y, h, d, paint, t = 0.045) {
  const w = pitch * 0.6;
  [...text].forEach((ch, i) => {
    for (const [x0, y0, x1, y1] of LETTERS[ch] ?? []) {
      const [ax, ay, bx, by] = [
        u0 + i * pitch + x0 * w,
        y + y0 * h,
        u0 + i * pitch + x1 * w,
        y + y1 * h,
      ];
      const l = Math.hypot(bx - ax, by - ay),
        [nx, ny] = [(-(by - ay) / l) * t, ((bx - ax) / l) * t];
      quad4(
        out,
        'trim',
        F.P(ax - nx, ay - ny, d),
        F.P(bx - nx, by - ny, d),
        F.P(bx + nx, by + ny, d),
        F.P(ax + nx, ay + ny, d),
        paint,
      );
    }
  });
}
function front(out, detail) {
  const F = wallFace([34.4, 8.5], [34.9, -6.1]),
    L = F.length;
  const [e0, e1, b0, b1] = [0.3, L - 0.42, 5.55, 13.92];
  if (!detail) {
    put(out, 'trim', F, 0, L, 5.26, T, 0, frame);
    put(out, 'glass', F, e0, e1, b0, b1, 0.1, glass);
  } else {
    put(out, 'trim', F, 0, e0, 5.26, T, 0, steel);
    put(out, 'trim', F, e1, L, 5.26, T, 0, steel);
    put(out, 'trim', F, e0, e1, 5.26, b0, 0, steel);
    put(out, 'trim', F, e0, e1, b1, T, 0, steel);
    put(out, 'glass', F, e0, e1, b0, b1, detail === 2 ? -0.16 : 0, glass);
    if (detail === 2) {
      quad4(
        out,
        'trim',
        F.P(e0, b0, 0),
        F.P(e0, b0, -0.16),
        F.P(e0, b1, -0.16),
        F.P(e0, b1, 0),
        frame,
      );
      quad4(
        out,
        'trim',
        F.P(e1, b0, -0.16),
        F.P(e1, b0, 0),
        F.P(e1, b1, 0),
        F.P(e1, b1, -0.16),
        frame,
      );
      quad4(
        out,
        'trim',
        F.P(e0, b0, 0),
        F.P(e1, b0, 0),
        F.P(e1, b0, -0.16),
        F.P(e0, b0, -0.16),
        frame,
      );
      quad4(
        out,
        'trim',
        F.P(e0, b1, -0.16),
        F.P(e1, b1, -0.16),
        F.P(e1, b1, 0),
        F.P(e0, b1, 0),
        frame,
      );
    }
    const [m, r] = detail === 2 ? [-0.1, -0.08] : [0.05, 0.07];
    for (let i = 1; i < 9; i++)
      put(
        out,
        'trim',
        F,
        e0 + ((e1 - e0) * i) / 9 - 0.045,
        e0 + ((e1 - e0) * i) / 9 + 0.045,
        b0,
        b1,
        m,
        frame,
      );
    for (const y of [6.92, 9.66, 12.61])
      put(out, 'trim', F, e0, e1, y - 0.045, y + 0.045, r, frame);
    if (detail === 2) write(out, F, 'SEATTLE AQUARIUM', 1.2, 0.757, 5.93, 0.52, 0.06, letter);
  }
  railing(
    out,
    detail,
    [
      [34.2, T, 8.2],
      [34.65, T, -5.9],
      [27.1, T, -6.1],
      [27.05, T, -9.7],
    ],
    { top: oak },
  );
  // Cheek towards the open stair.
  quad4(
    out,
    'ribbed',
    [34.9, 5.26, -6.1],
    [26.9, 5.1, -6.3],
    [26.9, T, -6.3],
    [34.9, T, -6.1],
    metal,
  );
}
const BASE = [
  [-12, 18.7],
  [-6, 17.2],
  [0, 15.5],
  [3.6, 13.9],
  [5, 12.6],
  [25.8, 8.4],
  [26.8, 7.1],
];
function base(out, detail, C) {
  // Dark soffit between the overhang and the ground floor.
  const run = BASE.slice(1).map((b, i) => Math.hypot(b[0] - BASE[i][0], b[1] - BASE[i][1]));
  const total = run.reduce((a, b) => a + b, 0);
  const inner = (s) => {
    let v = Math.max(0, 1 - s / 49) * total,
      i = 0;
    while (i < run.length - 1 && v > run[i]) v -= run[i++];
    const p = mix(BASE[i], BASE[i + 1], Math.min(1, v / run[i]));
    return [p[0], 3.62, p[1]];
  };
  for (let i = 0; i + 1 < C.p.length; i++) {
    if (C.s[i + 1] > 49) continue;
    const [a, b] = [spot(C, i, 0.09, slatFoot(C.s[i])), spot(C, i + 1, 0.09, slatFoot(C.s[i + 1]))];
    sheet(out, 'trim', a, inner(C.s[i]), inner(C.s[i + 1]), b, soffit);
  }
  const tip = spot(C, C.p.length - 1, 0.09, 0);
  const edge = [
    [tip[0], tip[2], 26.8, 3.62, 7.1],
    [34.53, 4.6, 26.8, 3.62, 2],
    [34.8, -3.2, 26.8, 3.62, -3.6],
    [34.9, -6.1, 26.9, 5.1, -6.3],
  ];
  for (let i = 0; i < 3; i++) {
    const [p, q] = [edge[i], edge[i + 1]];
    quad4(
      out,
      'trim',
      [q[0], 5.26, q[1]],
      [p[0], 5.26, p[1]],
      [p[2], p[3], p[4]],
      [q[2], q[3], q[4]],
      soffit,
    );
  }
  // Ground floor: boards round the west end, glazing towards the plaza.
  const H = 3.95;
  for (let i = 0; i < 4; i++) {
    const F = wallFace(BASE[i], BASE[i + 1]);
    put(out, 'cedar', F, 0, F.length, 0, H, 0, mix(cedar, cedarDeep, 0.5));
    put(out, 'concrete', F, 0, F.length, G, 0, 0, concreteLow);
    if (detail === 2)
      for (let y = 0.1; y < H; y += 0.2) put(out, 'cedar', F, 0, F.length, y, y + 0.06, 0.05, gap);
  }
  const back = wallFace([-12, 19.65], [-12, 17.9]);
  put(out, 'ribbed', back, 0, 1.75, G, 3.9, 0, metal);
  for (const [a, b, bays] of [
    [BASE[4], BASE[5], 14],
    [BASE[5], BASE[6], 1],
    [BASE[6], [26.8, -3.6], 8],
  ]) {
    const F = wallFace(a, b);
    put(
      out,
      'glass',
      F,
      0,
      F.length,
      0.1,
      H,
      0,
      bays === 14 ? mix(glass, glassDark, 0.35) : glassDark,
    );
    put(out, 'concrete', F, 0, F.length, G, 0.1, 0, concreteLow);
    if (detail < 2) continue;
    for (let i = 0; i <= bays; i++) {
      const u = Math.min(F.length - 0.05, Math.max(0.05, (F.length * i) / bays));
      put(out, 'trim', F, u - 0.05, u + 0.05, 0.1, H, 0.07, frame);
    }
    if (bays === 8) {
      put(out, 'trim', F, 0, F.length, 2.2, 2.5, 0.1, frame);
      for (const u of [1.35, 5.4, 9.4])
        for (const e of [-1, -0.06, 0.06, 1])
          put(out, 'trim', F, u + e * 0.95 - 0.03, u + e * 0.95 + 0.03, 0.1, 2.2, 0.1, rail);
    }
  }
  put(out, 'concrete', wallFace([26.8, -3.6], [26.9, -6.3]), 0, 2.7, G, 5.2, 0, concrete);
  // Slanted pier under the corner.
  const [lo, hi] = [
    [
      [22.5, 10],
      [23.6, 10],
      [23.6, 9.3],
      [22.5, 9.3],
    ],
    [
      [22.4, 10.2],
      [24.6, 10.2],
      [24.6, 8.5],
      [22.4, 8.5],
    ],
  ];
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    quad4(
      out,
      'concrete',
      [lo[i][0], G, lo[i][1]],
      [lo[j][0], G, lo[j][1]],
      [lo[j][0], 0, lo[j][1]],
      [lo[i][0], 0, lo[i][1]],
      metalLit,
    );
    quad4(
      out,
      'concrete',
      [lo[i][0], 0, lo[i][1]],
      [lo[j][0], 0, lo[j][1]],
      [hi[j][0], 4.4, hi[j][1]],
      [hi[i][0], 4.4, hi[i][1]],
      metalLit,
    );
  }
}

// ---- Outer stair along the slats -----------------------------------------------------------------
const WIDE = 3.4;
const archFoot = (s) =>
  ramp1(
    [
      [65.5, G],
      [66.2, 0],
      [68, 3.6],
      [71, 6],
      [76, 8.2],
      [81, 9.4],
    ],
    s,
  );
function outerStair(out, detail, C) {
  // The dark wall that shows under the stair at the north end.
  const back = (s) => (s > 82 ? 0 : -0.3);
  band(
    out,
    'ribbed',
    C,
    (s) => [back(s), G],
    (s) => [back(s), Math.min(slatFoot(s) + 0.1, 10.4)],
    metal,
    { from: 47 },
  );
  band(
    out,
    'trim',
    C,
    (s) => [-0.3, slatFoot(s)],
    (s) => [0.05, slatFoot(s)],
    soffit,
    { from: 47, to: 66 },
  );
  band(
    out,
    'concrete',
    C,
    () => [0, 10.4],
    () => [0, 10.5],
    concrete,
    { from: 81.5 },
  );
  const samples = [];
  for (let i = 0; i + 1 < STAIR.length; i++) {
    const [[a, p], [b, q]] = [STAIR[i], STAIR[i + 1]];
    const n = p === q ? tier(detail, 1, 1, 2) : tier(detail, 2, 4, Math.round((q - p) / 0.17));
    for (let k = 0; k < n; k++)
      samples.push([
        a + ((b - a) * k) / n,
        a + ((b - a) * (k + 1)) / n,
        p + ((q - p) * (detail === 2 ? k + 1 : k)) / n,
        p + ((q - p) * (k + 1)) / n,
      ]);
  }
  samples.push([81, 83, 10.4, 10.4], [83, 84.95, 10.4, 10.4]);
  let old = G;
  for (const [s0, s1, y0, y1] of samples) {
    const arch = s1 > 66.2;
    const [f0, f1] = arch ? [archFoot(s0), archFoot(s1)] : [G, G];
    const [a, b] = [place(C, s0, WIDE, y0), place(C, s1, WIDE, y1)];
    const [c, d] = [place(C, s0, 0.06, y0), place(C, s1, 0.06, y1)];
    // Tread, riser, outer face, soffit of the arch and the inner face near the foot.
    quad4(out, 'deck', b, a, c, d, concrete);
    if (detail === 2 && y0 - old > 0.01)
      quad4(
        out,
        'concrete',
        place(C, s0, WIDE, Math.max(old, y0 - 0.2)),
        place(C, s0, 0.06, Math.max(old, y0 - 0.2)),
        c,
        a,
        concreteLow,
      );
    quad4(out, 'concrete', place(C, s1, WIDE, f1), place(C, s0, WIDE, f0), a, b, concrete);
    if (arch)
      quad4(
        out,
        'concrete',
        place(C, s1, 0.06, f1),
        place(C, s0, 0.06, f0),
        place(C, s0, WIDE, f0),
        place(C, s1, WIDE, f1),
        mix(concrete, concreteLow, 0.6),
      );
    if (s0 < 57)
      quad4(out, 'concrete', place(C, s0, 0.06, G), place(C, s1, 0.06, G), d, c, concreteLow);
    old = y0;
  }
  if (detail === 2)
    quad4(
      out,
      'concrete',
      place(C, 41, WIDE, G),
      place(C, 41, 0.06, G),
      place(C, 41, 0.06, 0),
      place(C, 41, WIDE, 0),
      concreteLow,
    );
  // Upper end, where the bridge goes on.
  quad4(
    out,
    'concrete',
    place(C, 84.95, WIDE, 9.4),
    place(C, 84.95, WIDE, 10.4),
    place(C, 84.95, 0.06, 10.4),
    place(C, 84.95, 0.06, 9.4),
    concrete,
  );
  const knots = [41, 47, 53, 57, 62.5, 68, 71, 76, 81, 84.9];
  railing(
    out,
    detail,
    knots.map((s) => place(C, s, WIDE - 0.12, stair(s) + 0.05)),
  );
  const upper = [0.3, 6, 12, 18, 24, 30, 36, 41, 46, 51, 56, 61, 66, 72, 79.5].map((s) =>
    place(C, s, -0.12, slatTop(s) - 0.05),
  );
  railing(out, detail, upper, { top: oak });
}

// ---- Land side, open stair and lift tower --------------------------------------------------------
function landSide(out, detail) {
  const F = wallFace([27.2, -13.95], [-22.7, -14]),
    L = F.length,
    at = (x) => 27.2 - x;
  const windows = [
    {
      u: at(3.2),
      w: 7.4,
      y: 7.45,
      h: 6.05,
      bars: [4, 3],
      tint: mix(glass, glassDark, 0.6),
      recess: 0.2,
    },
    { u: at(15.9), w: 0.95, y: 10.6, h: 2.1, tint: glassDark },
    { u: at(-7.7), w: 0.95, y: 11.15, h: 1.95, tint: glassDark },
  ];
  // The roof falls away behind the yard, so the wall ends lower there.
  const E = wallFace([27.2, -13.95], [-16, -14]);
  const w = wall(out, detail, 'ribbed', [27.2, -13.95], [-16, -14], 6.9, W, metalLit, windows, {
    side: metal,
  });
  // A dark backing keeps the fine seams between wall pieces closed.
  if (detail === 2) put(out, 'trim', E, 0.1, E.length, 5, W, -0.6, metal);
  put(out, 'trim', E, 0, E.length, W, W + 0.16, 0.06, steel);
  put(out, 'trim', E, 0, 1.6, W, T, 0, steel);
  put(out, 'ribbed', w, 0, at(8.5), 5.3, 6.9, 0, metalLit);
  put(out, 'concrete', w, 0, at(8.5), G, 5.3, 0, concrete);
  put(out, 'concrete', w, at(8.5), E.length, G, 5, 0, concrete);
  put(out, 'ribbed', w, at(8.5), E.length, 5, 6.9, 0, metalLit);
  const ring = [
    [-16, -14],
    [-22.7, -14],
    [-27.7, -12.8],
    [-28.4, -12.5],
    [-29.9, -11.2],
    [-32.7, -8.8],
    [-34.5, -7.1],
    [-35, -6.4],
    [-35.8, -5.1],
  ];
  for (let i = 0; i + 1 < ring.length; i++) {
    const [a, b] = [ring[i], ring[i + 1]],
      N = wallFace(a, b),
      n = N.length,
      [ya, yb] = [Math.max(10.5, terrace(a[0])), Math.max(10.5, terrace(b[0]))];
    put(out, 'ribbed', N, 0, n, G, 9.6, 0, metal);
    quad4(out, 'concrete', N.P(0, 9.6, 0), N.P(n, 9.6, 0), N.P(n, yb, 0), N.P(0, ya, 0), concrete);
  }
  if (!detail) return;
  // Frosted low windows with the name, under two sloping metal canopies.
  const panes = (x0, x1, n, y0, y1, paint) => {
    put(out, 'glass', F, at(x0), at(x1), y0, y1, 0.05, paint);
    if (detail === 2)
      for (let i = 0; i <= n; i++)
        put(
          out,
          'trim',
          F,
          at(x0) + ((x0 - x1) * i) / n - 0.06,
          at(x0) + ((x0 - x1) * i) / n + 0.06,
          y0,
          y1,
          0.09,
          frame,
        );
  };
  panes(20.3, 8.6, 6, 3.2, 5.1, frosted);
  panes(8.4, -1.2, 4, 4.3, 6.4, frosted);
  panes(-4.4, -6, 1, 5, 6.4, glassDark);
  panes(-8.6, -10.2, 1, 5.3, 6.6, glassDark);
  if (detail === 2) {
    put(out, 'trim', F, at(8.4), at(-1.2), 5.72, 5.84, 0.09, frame);
    write(
      out,
      F,
      'SEATTLE AQUARIUM',
      at(19.6),
      0.745,
      4.2,
      0.5,
      0.12,
      mix(letter, frosted, 0.25),
      0.05,
    );
  }
  for (const [x0, x1, y] of [
    [28.4, 8.5, 5.35],
    [9.4, -15.6, 6.95],
  ]) {
    const [u0, u1] = [at(x0), at(x1)];
    quad4(
      out,
      'ribbed',
      F.P(u0, y, 1.6),
      F.P(u1, y, 1.6),
      F.P(u1, y + 0.55, 0),
      F.P(u0, y + 0.55, 0),
      metal,
    );
    quad4(
      out,
      'trim',
      F.P(u0, y + 0.4, 0),
      F.P(u1, y + 0.4, 0),
      F.P(u1, y - 0.15, 1.6),
      F.P(u0, y - 0.15, 1.6),
      soffit,
    );
    put(out, 'trim', F, u0, u1, y - 0.15, y, 1.6, frame);
    for (const u of [u0, u1]) {
      const q = [F.P(u, y + 0.4, 0), F.P(u, y - 0.15, 1.6), F.P(u, y, 1.6), F.P(u, y + 0.55, 0)];
      quad4(out, 'trim', ...(u === u0 ? q : q.reverse()), frame);
    }
  }
  // Framed window that stands out of the wall.
  const [a, b, y0, y1, d] = [at(26), at(20.7), 5.7, 9.95, 0.6];
  const box = (u0, u1, v0, v1) => {
    put(out, 'trim', F, u0, u1, v0, v1, d, frame);
    quad4(out, 'trim', F.P(u0, v0, 0), F.P(u0, v0, d), F.P(u0, v1, d), F.P(u0, v1, 0), frame);
    quad4(out, 'trim', F.P(u1, v0, d), F.P(u1, v0, 0), F.P(u1, v1, 0), F.P(u1, v1, d), frame);
    quad4(out, 'trim', F.P(u0, v1, d), F.P(u1, v1, d), F.P(u1, v1, 0), F.P(u0, v1, 0), frame);
    quad4(out, 'trim', F.P(u0, v0, 0), F.P(u1, v0, 0), F.P(u1, v0, d), F.P(u0, v0, d), frame);
  };
  if (detail === 2) {
    box(a, a + 0.25, y0, y1);
    box(b - 0.25, b, y0, y1);
    box(a + 0.25, b - 0.25, y0, y0 + 0.25);
    box(a + 0.25, b - 0.25, y1 - 0.25, y1);
  } else box(a, b, y0, y1);
  put(
    out,
    'glass',
    F,
    a + 0.25,
    b - 0.25,
    y0 + 0.25,
    y1 - 0.25,
    detail === 2 ? 0.12 : d + 0.05,
    glassDark,
  );
  if (detail === 2) {
    for (let i = 1; i < 4; i++)
      put(
        out,
        'trim',
        F,
        a + 0.25 + 1.2 * i - 0.04,
        a + 0.25 + 1.2 * i + 0.04,
        y0 + 0.25,
        y1 - 0.25,
        0.18,
        frame,
      );
    for (const y of [7.2, 8.8])
      put(out, 'trim', F, a + 0.25, b - 0.25, y - 0.04, y + 0.04, 0.21, frame);
  }
}
function notch(out, detail) {
  // Wall behind the open stair: ribbed metal over concrete with a roller door.
  const F = wallFace([26.9, -6.3], [27.2, -13.95]);
  put(out, 'ribbed', F, 0, F.length, 5.2, T, 0, metal);
  const door = { u: 2.4, w: 3.3, y: 0, h: 4.1, pane: 'trim', tint: rgb('8f8c86'), recess: 0.12 };
  wall(
    out,
    detail,
    'concrete',
    [26.9, -6.3],
    [27.2, -13.95],
    0,
    5.2,
    concrete,
    detail ? [door] : [],
  );
  if (detail === 2) put(out, 'trim', F, 0.1, F.length, 0, 5.2, -0.6, concreteLow);
  put(out, 'concrete', F, 0, F.length, G, 0, 0, concreteLow);
  if (detail === 2) {
    for (let y = 0.3; y < 4; y += 0.33)
      put(out, 'trim', F, 0.76, 4.04, y, y + 0.05, -0.08, rgb('6f6c67'));
    put(out, 'trim', F, 1, 2.5, 4.35, 4.95, 0.06, rgb('77756f'));
  }
  // Tower.
  const X = [35.33, 38.37],
    Z = [-13.21, -10.09],
    top = 18.68;
  const walls = [
    [
      [X[0], Z[1]],
      [X[1], Z[1]],
    ],
    [
      [X[1], Z[1]],
      [X[1], Z[0]],
    ],
    [
      [X[1], Z[0]],
      [X[0], Z[0]],
    ],
    [
      [X[0], Z[0]],
      [X[0], Z[1]],
    ],
  ].map(([a, b]) => wallFace(a, b));
  cap(out, 'deck', rect(X[0], Z[0], X[1], Z[1]), top, plant);
  walls.forEach((K, i) => {
    const l = K.length;
    if (i % 2 === 0) {
      put(out, 'ribbed', K, 0, l, G, top, 0, metalLit);
      if (detail === 2)
        for (const y of [8.6, 16.9]) put(out, 'trim', K, 0, l, y, y + 0.06, 0.05, metal);
      return;
    }
    put(out, 'trim', K, 0, l, G, top, 0, steel);
    put(
      out,
      'glass',
      K,
      0.28,
      l - 0.28,
      i === 1 ? 3.3 : 0.4,
      18.4,
      0.05,
      i === 1 ? glass : mix(glass, glassDark, 0.5),
    );
    if (!detail) return;
    if (i === 1) put(out, 'glass', K, 0.28, l - 0.28, 0.1, 2.7, 0.05, glassDark);
    put(out, 'trim', K, l / 2 - 0.05, l / 2 + 0.05, 3.3, 18.4, 0.1, frame);
    for (const y of [5.5, 8.3, 11, 13.7, 16.3])
      put(out, 'trim', K, 0.28, l - 0.28, y - 0.06, y + 0.06, 0.13, frame);
    if (detail === 2)
      [3.3, 5.5, 8.3, 11, 13.7, 16.3].forEach((y, k) => {
        const [p, q] =
          k % 2
            ? [K.P(0.35, y + 0.1, 0.08), K.P(l / 2, y + 2.4, 0.08)]
            : [K.P(l / 2, y + 0.1, 0.08), K.P(l - 0.35, y + 2.2, 0.08)];
        beam(out, 'trim', p, q, 0.06, 0.06, rail);
      });
  });
  if (detail)
    block(out, 'trim', [X[1], Z[0], X[1] + 1.5, Z[1] + 0.3], 2.8, 3.1, frame, { bottom: true });
  // Gallery from the roof to the lift, with a thin canopy on posts.
  const [z0, z1] = [-13.2, -9.95];
  block(out, 'trim', [27.15, z0, 35.4, z1], 13.5, 14.08, frame, {
    roof: 'deck',
    roofPaint: paving,
    bottom: true,
  });
  block(out, 'trim', [22, -12.6, 35.4, -9.7], 17.35, 17.65, frame, { bottom: true });
  for (const [x, y] of [
    [22.1, W],
    [28.2, 14],
  ])
    for (const z of [-12.4, -9.9])
      if (detail || z < -10)
        block(out, 'trim', [x - 0.09, z - 0.09, x + 0.09, z + 0.09], y, 17.4, frame, {
          top: false,
        });
  if (!detail) return;
  for (const z of [z0 + 0.1, z1 - 0.1])
    railing(out, detail, [
      [27.2, 14.08, z],
      [35.3, 14.08, z],
    ]);
  // Folded steel stair: front flights climb to the tower, back flights return to the building.
  const [xa, xb, xm, xn] = [27.7, 35.2, 29.4, 33.7];
  const flight = (x0, y0, x1, y1, za, zb) => {
    const n = detail === 2 ? Math.max(3, Math.round((y1 - y0) / 0.18)) : 1,
      right = x1 > x0;
    for (const z of [za, zb]) {
      const q = [
        [x0, y0 - 0.32, z],
        [x1, y1 - 0.32, z],
        [x1, y1 + 0.06, z],
        [x0, y0 + 0.06, z],
      ];
      if (!right) q.splice(0, 4, q[1], q[0], q[3], q[2]);
      quad4(out, 'trim', ...q.map(([x, y]) => [x, y, z + 0.03]), frame);
      quad4(out, 'trim', ...[q[1], q[0], q[3], q[2]].map(([x, y]) => [x, y, z - 0.03]), frame);
    }
    for (let i = 0; i < n; i++) {
      const [p, q] = [i / n, (i + 1) / n].map((t) => x0 + (x1 - x0) * t),
        y = y0 + ((y1 - y0) * (i + (detail === 2 ? 1 : 0.5))) / n;
      const [l, r] = right ? [p, q] : [q, p];
      if (detail === 2) {
        quad4(out, 'trim', [l, y, zb], [r, y, zb], [r, y, za], [l, y, za], metalLit);
        quad4(
          out,
          'trim',
          [l, y - 0.05, za],
          [r, y - 0.05, za],
          [r, y - 0.05, zb],
          [l, y - 0.05, zb],
          frame,
        );
      } else {
        const [yl, yr] = right ? [y0, y1] : [y1, y0];
        quad4(out, 'trim', [l, yl, zb], [r, yr, zb], [r, yr, za], [l, yl, za], metalLit);
        quad4(
          out,
          'trim',
          [l, yl - 0.1, za],
          [r, yr - 0.1, za],
          [r, yr - 0.1, zb],
          [l, yl - 0.1, zb],
          frame,
        );
      }
    }
    if (detail === 2)
      for (const z of [za + 0.04, zb - 0.04])
        railing(
          out,
          2,
          [
            [x0, y0, z],
            [x1, y1, z],
          ],
          { post: 1.2 },
        );
  };
  const [za, zm, zb] = [-13.1, -11.6, -10];
  const [land0, land1] = [
    [5.9, 9, 12.4],
    [3.7, 7.2, 10.8],
  ];
  for (const y of land0) block(out, 'trim', [xa, za, xm, zb], y - 0.3, y, frame, { bottom: true });
  for (const y of land1) block(out, 'trim', [xn, za, xb, zb], y - 0.3, y, frame, { bottom: true });
  flight(xm, 0.6, xn, 3.7, zm + 0.1, zb);
  for (let k = 0; k < 3; k++) {
    flight(xn, land1[k], xm, land0[k], za, zm - 0.1);
    flight(xm, land0[k], xn, k === 2 ? 14 : land1[k + 1], zm + 0.1, zb);
  }
  block(out, 'concrete', [27.3, -13.6, 35.3, -9.6], G, 0.6, concreteLow);
}

function make(out, detail) {
  const C = curve(detail);
  slats(out, detail, C);
  roof(out, detail, C);
  machines(out, detail);
  masts(out, detail);
  front(out, detail);
  base(out, detail, C);
  outerStair(out, detail, C);
  landSide(out, detail);
  notch(out, detail);
}
export function buildSkyline(out) {
  make(out, 0);
}
export function buildDistrict(out) {
  make(out, 1);
}
export function buildMaster(out) {
  make(out, 2);
}
