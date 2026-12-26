/**
 * Humo Arena, Tashkent, in map axes: +X east, +Z south, meters, origin at the mapped center of the arena.
 * The plan is the mapped outline (OpenStreetMap way 636288920); the podium edge, the stairs and the glass front follow
 * the mapped fences, steps and edges around it. Heights are read from one open photograph whose viewpoint was solved
 * from those mapped corners, scaled to the published height of 40 m.
 */
export const surfaces = {
  skin: { slot: 'wall', graph: 'metal_standing_seam', roughness: 0.62, metallic: 0.2 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.58, metallic: 0.2 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.6, metallic: 0.1 },
  deck: { slot: 'foundation', graph: 'concrete_panel', roughness: 0.9 },
  glass: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'Dark glazing, louvers and shaded openings',
    roughness: 0.35,
  },
  emblem: { slot: 'trim', localRef: 'palette:#fefefe', name: 'Blue bird emblem', roughness: 0.6 },
};

const OUTLINE = [
  [-4.7, 83.1],
  [2.9, 76.9],
  [12.4, 69.2],
  [21.2, 60.0],
  [27.3, 53.6],
  [40.2, 39.1],
  [51.9, 23.2],
  [62.7, 6.0],
  [72.9, -11.8],
  [77.1, -30.1],
  [74.8, -47.3],
  [68.7, -61.8],
  [59.7, -73.7],
  [48.6, -82.8],
  [35.9, -89.1],
  [21.4, -92.5],
  [7.6, -92.4],
  [-5.9, -88.6],
  [-16.5, -82.6],
  [-27.9, -71.5],
  [-37.8, -57.2],
  [-46.7, -41.5],
  [-55.5, -25.2],
  [-63.1, -5.9],
  [-69.6, 12.3],
  [-74.9, 30.7],
  [-77.6, 44.5],
  [-77.6, 54.3],
  [-74.5, 64.2],
  [-70.1, 73.1],
  [-62.6, 81.3],
  [-55.0, 86.5],
  [-46.0, 91.2],
  [-37.0, 93.6],
  [-25.5, 92.5],
  [-14.2, 89.1],
];
const MID = [-3.3, 1.8],
  AXIS = [0.499, -0.866],
  PEAK = [15, 40, -29];
const DEG = Math.PI / 180;
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const cross = (a, b) => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const unit = (v) => {
  const d = Math.hypot(...v) || 1;
  return v.map((n) => n / d);
};
const neg = (v) => v.map((n) => -n);
const UP = [0, 1, 0],
  DOWN = [0, -1, 0];

/** One triangle turned so that it is seen from the side `look` points to. */
function tri(out, slot, a, b, c, look, tint) {
  let n = cross(sub(b, a), sub(c, a));
  if (Math.hypot(...n) < 1e-5) return;
  if (dot(n, look) < 0) {
    [b, c] = [c, b];
    n = neg(n);
  }
  const uv = [
    [0, 0],
    [1, 0],
    [1, 1],
  ];
  out.addTriangle(slot, 'palette:#ffffff', [a, b, c], unit(n), uv, tint);
}
function quad(out, slot, a, b, c, d, look, tint) {
  tri(out, slot, a, b, c, look, tint);
  tri(out, slot, a, c, d, look, tint);
}
/** A wall frame: a point on the ground, `deg` the way it faces (0 is +Z, 90 is +X), s to the right as seen from outside. */
const frame = (x, z, deg, y = 0) => ({
  o: [x, y, z],
  s: [Math.cos(deg * DEG), 0, -Math.sin(deg * DEG)],
  n: [Math.sin(deg * DEG), 0, Math.cos(deg * DEG)],
});
const at = (F, s, h, d = 0) => F.o.map((v, i) => v + F.s[i] * s + F.n[i] * d + (i === 1 ? h : 0));
/** A flat rectangle in the wall plane. */
function panel(out, slot, F, s0, s1, h0, h1, d, tint) {
  quad(
    out,
    slot,
    at(F, s0, h0, d),
    at(F, s1, h0, d),
    at(F, s1, h1, d),
    at(F, s0, h1, d),
    F.n,
    tint,
  );
}
/** A box in a wall frame; `skip` names faces that sit in something: f(ront) b(ack) l r t u(nder). */
function slab(out, slot, F, [s0, s1], [h0, h1], [d0, d1], tint, skip = 'bu') {
  const p = (s, h, d) => at(F, s, h, d);
  if (!skip.includes('f')) panel(out, slot, F, s0, s1, h0, h1, d1, tint);
  if (!skip.includes('b'))
    quad(out, slot, p(s0, h0, d0), p(s1, h0, d0), p(s1, h1, d0), p(s0, h1, d0), neg(F.n), tint);
  if (!skip.includes('l'))
    quad(out, slot, p(s0, h0, d0), p(s0, h0, d1), p(s0, h1, d1), p(s0, h1, d0), neg(F.s), tint);
  if (!skip.includes('r'))
    quad(out, slot, p(s1, h0, d0), p(s1, h0, d1), p(s1, h1, d1), p(s1, h1, d0), F.s, tint);
  if (!skip.includes('t'))
    quad(out, slot, p(s0, h1, d0), p(s1, h1, d0), p(s1, h1, d1), p(s0, h1, d1), UP, tint);
  if (!skip.includes('u'))
    quad(out, slot, p(s0, h0, d0), p(s1, h0, d0), p(s1, h0, d1), p(s0, h0, d1), DOWN, tint);
}
/** Arch line from left to right over a half width; `pointed` bends the shoulders and gives a peak. */
function arch(half, spring, rise, n, pointed = false) {
  if (!rise)
    return [
      [-half, spring],
      [half, spring],
    ];
  return Array.from({ length: n + 1 }, (_, i) => {
    const t = -1 + (2 * i) / n,
      a = Math.abs(t);
    if (!pointed)
      return [-half * Math.cos((Math.PI * i) / n), spring + rise * Math.sin((Math.PI * i) / n)];
    return [half * t, spring + rise * (0.72 * Math.sqrt(Math.max(0, 1 - a * a)) + 0.28 * (1 - a))];
  });
}
/**
 * A wall field with openings side by side. An opening is { s, half, sill, spring, rise, n, pointed, depth, back, side }:
 * reveals run in by `depth` and end at a `back` face of [slot, tint] (none when null).
 */
function wall(out, slot, F, s0, s1, h0, h1, d, tint, openings = []) {
  let from = s0;
  for (const o of [...openings].sort((a, b) => a.s - b.s)) {
    const l = o.s - o.half,
      r = o.s + o.half;
    if (l > from + 1e-6) panel(out, slot, F, from, l, h0, h1, d, tint);
    if (o.sill > h0 + 1e-6) panel(out, slot, F, l, r, h0, o.sill, d, tint);
    opening(out, slot, F, o, h1, d, tint);
    from = r;
  }
  if (s1 > from + 1e-6) panel(out, slot, F, from, s1, h0, h1, d, tint);
}
function opening(out, slot, F, o, top, d, tint) {
  const line = arch(o.half, o.spring, o.rise ?? 0, o.n ?? 8, o.pointed).map(([s, h]) => [
      s + o.s,
      h,
    ]),
    side = o.side ?? [slot, tint],
    e = d - o.depth,
    l = o.s - o.half,
    r = o.s + o.half;
  for (let i = 0; i + 1 < line.length; i++) {
    const [a, b] = [line[i], line[i + 1]];
    quad(
      out,
      slot,
      at(F, a[0], a[1], d),
      at(F, b[0], b[1], d),
      at(F, b[0], top, d),
      at(F, a[0], top, d),
      F.n,
      tint,
    );
    quad(
      out,
      side[0],
      at(F, a[0], a[1], d),
      at(F, b[0], b[1], d),
      at(F, b[0], b[1], e),
      at(F, a[0], a[1], e),
      look(F, o, a, b),
      side[1],
    );
    if (o.back)
      quad(
        out,
        o.back[0],
        at(F, a[0], o.sill, e),
        at(F, b[0], o.sill, e),
        at(F, b[0], b[1], e),
        at(F, a[0], a[1], e),
        F.n,
        o.back[1],
      );
  }
  quad(
    out,
    side[0],
    at(F, l, o.sill, d),
    at(F, l, o.sill, e),
    at(F, l, line[0][1], e),
    at(F, l, line[0][1], d),
    F.s,
    side[1],
  );
  quad(
    out,
    side[0],
    at(F, r, o.sill, d),
    at(F, r, o.sill, e),
    at(F, r, line[0][1], e),
    at(F, r, line[0][1], d),
    neg(F.s),
    side[1],
  );
  if (!o.open)
    quad(
      out,
      side[0],
      at(F, l, o.sill, d),
      at(F, r, o.sill, d),
      at(F, r, o.sill, e),
      at(F, l, o.sill, e),
      UP,
      side[1],
    );
}
/** Inner side of an arch line: toward the middle of the opening and down. */
const look = (F, o, a, b) => {
  const m = o.s - (a[0] + b[0]) / 2;
  return [F.s[0] * m, -0.6 * o.half, F.s[2] * m];
};
/** A plan polygon [x, z] split in triangles. */
function clip(ring) {
  const area = ring.reduce((s, p, i) => {
    const q = ring[(i + 1) % ring.length];
    return s + p[0] * q[1] - q[0] * p[1];
  }, 0);
  const P = area < 0 ? [...ring].reverse() : [...ring],
    T = [],
    turn = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
  for (let guard = 0; P.length > 3 && guard < 5000; guard++) {
    const i = P.findIndex((b, k) => {
      const a = P[(k + P.length - 1) % P.length],
        c = P[(k + 1) % P.length];
      if (turn(a, b, c) <= 1e-9) return false;
      return !P.some(
        (q) =>
          q !== a &&
          q !== b &&
          q !== c &&
          turn(a, b, q) >= -1e-9 &&
          turn(b, c, q) >= -1e-9 &&
          turn(c, a, q) >= -1e-9,
      );
    });
    const k = i < 0 ? 0 : i;
    T.push([P[(k + P.length - 1) % P.length], P[k], P[(k + 1) % P.length]]);
    P.splice(k, 1);
  }
  T.push(P);
  return T;
}
function flat(out, slot, ring, y, tint, up = true) {
  for (const t of clip(ring)) tri(out, slot, ...t.map(([x, z]) => [x, y, z]), up ? UP : DOWN, tint);
}

const mix = (a, b, t) => a + (b - a) * t;
/** Piecewise line through [x, y] pairs. */
const along = (table, x) => {
  if (x <= table[0][0]) return table[0][1];
  for (let i = 1; i < table.length; i++)
    if (x <= table[i][0])
      return mix(
        table[i - 1][1],
        table[i][1],
        (x - table[i - 1][0]) / (table[i][0] - table[i - 1][0]),
      );
  return table[table.length - 1][1];
};
/** The mapped outline, rounded: 12 points on every mapped side. */
const CURVE = OUTLINE.flatMap((p, i) => {
  const n = OUTLINE.length,
    [o, q, r] = [OUTLINE[(i + n - 1) % n], OUTLINE[(i + 1) % n], OUTLINE[(i + 2) % n]];
  return Array.from({ length: 12 }, (_, k) => {
    const t = k / 12;
    return [0, 1].map(
      (a) =>
        0.5 *
        (2 * p[a] +
          (q[a] - o[a]) * t +
          (2 * o[a] - 5 * p[a] + 4 * q[a] - r[a]) * t * t +
          (3 * p[a] - o[a] - 3 * q[a] + r[a]) * t ** 3),
    );
  });
});
const bearing = ([x, z]) => Math.atan2(z - MID[1], x - MID[0]) / DEG;
/** Turn a bearing (0 east, 90 south) into 0 to 360 counted from 60 degrees north of east, where no edge falls. */
const turned = (b) => (((b + 60) % 360) + 360) % 360;
function onOutline(b) {
  const n = CURVE.length;
  for (let i = 0; i < n; i++) {
    const [p, q] = [CURVE[i], CURVE[(i + 1) % n]],
      side = (v) => (v[0] - MID[0]) * Math.sin(b * DEG) - (v[1] - MID[1]) * Math.cos(b * DEG),
      [s, e] = [side(p), side(q)];
    if (s >= 0 === e >= 0) continue;
    const t = s / (s - e),
      m = [mix(p[0], q[0], t), mix(p[1], q[1], t)];
    if ((m[0] - MID[0]) * Math.cos(b * DEG) + (m[1] - MID[1]) * Math.sin(b * DEG) <= 0) continue;
    const d = Math.hypot(q[0] - p[0], q[1] - p[1]);
    let inner = [(q[1] - p[1]) / d, (p[0] - q[0]) / d];
    if (inner[0] * (MID[0] - m[0]) + inner[1] * (MID[1] - m[1]) < 0) inner = inner.map((v) => -v);
    return { p: m, inner, b, s: ((m[0] - MID[0]) * AXIS[0] + (m[1] - MID[1]) * AXIS[1]) / 99 };
  }
  throw new Error('No outline point at bearing ' + b);
}
/** Louver bands in the rounded eave (bearings) and the ends of the dark screen wall. */
const LOUVERS = [
  [-17.6, 29],
  [57, 71],
  [90.5, 122],
];

/** Columns around the arena, equal steps along the curve, moved onto the bearings where something starts. */
function columns(count) {
  const n = CURVE.length,
    list = Array.from({ length: count }, (_, i) =>
      turned(bearing(CURVE[Math.round((i * n) / count) % n])),
    );
  for (const b of [...LOUVERS.flat(), -47, -60, -204, -211, -235, -250]) {
    const want = turned(b);
    let best = 0;
    for (let i = 0; i < count; i++)
      if (Math.abs(list[i] - want) < Math.abs(list[best] - want)) best = i;
    list[best] = want;
  }
  return [...new Set(list)].sort((a, b) => a - b).map((v) => onOutline(v - 60));
}
/** Height of the dark screen on the wall, 0 to 1: none on the south-east side, all of it in the north and west. */
function screen(b) {
  const v = turned(b) - 60; // -60 to 300
  if (v <= -17.6)
    return along(
      [
        [-60, 1],
        [-47, 0.9],
        [-37, 0.8],
        [-23, 0.64],
        [-17.6, 0],
      ],
      v,
    );
  if (v >= 110)
    return along(
      [
        [110, 0],
        [125, 0.64],
        [135, 0.8],
        [145, 0.9],
        [156, 1],
      ],
      v,
    );
  return 0;
}
const silver = [0.6, 0.61, 0.61],
  eaveTint = [0.56, 0.585, 0.61],
  skinTint = [0.52, 0.505, 0.46],
  screenTint = [0.2, 0.215, 0.235],
  seamTint = [0.1, 0.11, 0.12],
  louverTint = [0.1, 0.105, 0.11],
  shade = [0.055, 0.06, 0.065],
  glassTint = [0.05, 0.075, 0.075],
  white = [0.68, 0.7, 0.72],
  paving = [0.4, 0.385, 0.36],
  stairTint = [0.25, 0.25, 0.245],
  blue = [0.012, 0.09, 0.42],
  navy = [0.008, 0.035, 0.2];
const FOOT = 9.9,
  LEAN = 4.3,
  DECK = 5,
  BASE = -2.5;
const crease = (s) =>
  along(
    [
      [-1, 14],
      [-0.87, 14.4],
      [-0.35, 16.6],
      [0, 19],
      [0.64, 20.7],
      [1, 21.2],
    ],
    s,
  );
const put = (c, d, y) => [c.p[0] + c.inner[0] * d, y, c.p[1] + c.inner[1] * d];
const wallAt = (c, f) => put(c, LEAN * (1 - f) ** 1.4, mix(FOOT, crease(c.s), f));
/** The rounded eave: distance from the outline and height above the crease. */
const EAVE = [
  [0, 0],
  [0.25, 1.5],
  [1.3, 2.6],
  [4, 3.4],
];
/** Roof height for a share k of the way from the peak to the eave. */
function roofAt(c, k, lift = 0) {
  const e = put(c, 4, crease(c.s) + 3.4);
  return [mix(PEAK[0], e[0], k), mix(PEAK[1], e[1], k ** 1.75) + lift, mix(PEAK[2], e[2], k)];
}
const outside = (c, up = 0.3) => [-c.inner[0], up, -c.inner[1]];
function shell(out, count, detail) {
  const C = columns(count),
    pairs = C.map((c, i) => [c, C[(i + 1) % C.length]]),
    bands = [1, 2, 4][detail],
    rings = [
      [1, 0.6, 0.3],
      [1, 0.92, 0.62, 0.35, 0.14],
      [1, 0.95, 0.75, 0.55, 0.36, 0.18, 0.07],
    ][detail],
    step = 0.9,
    rise = 0.55;
  for (const [a, b] of pairs) {
    const m = outside(a, 0);
    // the leaning wall, with the dark screen below its slanting upper edge
    const [ga, gb] = [screen(a.b), screen(b.b)];
    for (let i = 0; i < bands; i++) {
      // Each cell is cut along the slanting edge, so that the edge runs straight through all bands.
      const [f0, f1] = [i / bands, (i + 1) / bands],
        cell = [
          [0, f0],
          [1, f0],
          [1, f1],
          [0, f1],
        ],
        over = ([u, f]) => f - mix(ga, gb, u);
      for (const [k, tint] of [
        [-1, screenTint],
        [1, skinTint],
      ]) {
        const part = [];
        cell.forEach((p, j) => {
          const q = cell[(j + 1) % 4],
            [h0, h1] = [k * over(p), k * over(q)];
          if (h0 >= 0) part.push(p);
          if (h0 * h1 < 0) part.push([0, 1].map((x) => p[x] + ((q[x] - p[x]) * h0) / (h0 - h1)));
        });
        const at3 = part.map(([u, f]) => wallAt(a, f).map((v, x) => mix(v, wallAt(b, f)[x], u)));
        for (let j = 1; j + 1 < at3.length; j++)
          tri(out, 'skin', at3[0], at3[j], at3[j + 1], m, tint);
      }
    }
    // seams of the screen
    if (detail > 1)
      for (const f of [0.19, 0.38, 0.57, 0.76]) {
        if (Math.min(ga, gb) < f + 0.03) continue;
        const lift = (p, c) => [p[0] - c.inner[0] * 0.05, p[1], p[2] - c.inner[1] * 0.05];
        quad(
          out,
          'glass',
          lift(wallAt(a, f), a),
          lift(wallAt(b, f), b),
          lift(wallAt(b, f + 0.022), b),
          lift(wallAt(a, f + 0.022), a),
          m,
          seamTint,
        );
      }
    // rounded eave
    const mid = turned(a.b + ((turned(b.b) - turned(a.b) + 360) % 360) / 2) - 60,
      louver = LOUVERS.some(([l, r]) => mid > l && mid < r),
      eave = detail ? EAVE : [EAVE[0], EAVE[2], EAVE[3]];
    for (let i = 0; i + 1 < eave.length; i++) {
      const e = (c, [d, y]) => put(c, d, crease(c.s) + y),
        dark = louver && (detail ? i < 2 : i < 1);
      quad(
        out,
        dark ? 'glass' : 'roof',
        e(a, eave[i]),
        e(b, eave[i]),
        e(b, eave[i + 1]),
        e(a, eave[i + 1]),
        outside(a, 0.2 + i),
        dark ? louverTint : eaveTint,
      );
    }
    // soffit and the glass behind the promenade
    quad(
      out,
      'metal',
      put(a, LEAN, FOOT),
      put(b, LEAN, FOOT),
      put(b, 9.5, 8.8),
      put(a, 9.5, 8.8),
      DOWN,
      seamTint,
    );
    quad(
      out,
      'glass',
      put(a, 9.5, DECK - 0.5),
      put(b, 9.5, DECK - 0.5),
      put(b, 9.5, 8.8),
      put(a, 9.5, 8.8),
      m,
      glassTint,
    );
    // lower roof, a dark step, the upper roof
    const lower = detail > 1 ? [1, 0.95, step] : [1, step];
    for (let i = 0; i + 1 < lower.length; i++)
      quad(
        out,
        'roof',
        roofAt(a, lower[i]),
        roofAt(b, lower[i]),
        roofAt(b, lower[i + 1]),
        roofAt(a, lower[i + 1]),
        UP,
        silver,
      );
    quad(
      out,
      'metal',
      roofAt(a, step),
      roofAt(b, step),
      roofAt(b, step + 0.004, rise),
      roofAt(a, step + 0.004, rise),
      outside(a, 0),
      louverTint,
    );
    for (let i = 0; i < rings.length; i++) {
      const at0 = (c) => roofAt(c, (step + 0.004) * rings[i], rise * rings[i]);
      if (i + 1 < rings.length) {
        const at1 = (c) => roofAt(c, (step + 0.004) * rings[i + 1], rise * rings[i + 1]);
        quad(out, 'roof', at0(a), at0(b), at1(b), at1(a), UP, silver);
      } else tri(out, 'roof', at0(a), at0(b), PEAK, UP, silver);
    }
  }
  if (detail < 1) return;
  // light frames over the louvers
  const gap = detail > 1 ? 2.8 : 7;
  for (const [l, r] of LOUVERS) {
    const A = onOutline(l).p,
      B = onOutline(r).p,
      n = Math.max(2, Math.round(Math.hypot(A[0] - B[0], A[1] - B[1]) / gap));
    for (let i = 0; i <= n; i++) {
      const c = onOutline(mix(l, r, i / n)),
        across = [-c.inner[1] * 0.11, 0, c.inner[0] * 0.11];
      for (let k = 0; k < 2; k++) {
        const e = ([d, y], w) => put(c, d - 0.1, crease(c.s) + y).map((v, q) => v + across[q] * w);
        quad(
          out,
          'metal',
          e(EAVE[k], -1),
          e(EAVE[k], 1),
          e(EAVE[k + 1], 1),
          e(EAVE[k + 1], -1),
          outside(c, 0.2 + k),
          eaveTint,
        );
      }
    }
  }
}

/** Promenade edge (mapped railings) from the east corner over north and west to the stairs. */
const WEST = [
  [93.6, -65.5],
  [83.3, -74.8],
  [73.3, -83.8],
  [67.2, -84.5],
  [63.6, -87.8],
  [48.6, -97.8],
  [38.5, -101.1],
  [22.7, -104.2],
  [8.7, -105.1],
  [-7.5, -101.1],
  [-23.4, -91.7],
  [-32.3, -83],
  [-46.5, -62.1],
  [-61.3, -32.7],
  [-72.5, -6.1],
  [-78.9, 11.4],
  [-84.1, 29.1],
  [-87.2, 42.9],
  [-102.4, 43.6],
  [-102.6, 54.3],
  [-90.5, 53.8],
  [-89.3, 65.8],
  [-84.4, 63.8],
  [-79.4, 73.4],
  [-71, 84.3],
  [-60.3, 93.5],
  [-47, 100.1],
  [-31.6, 102.5],
  [-14.4, 100],
  [0.6, 92.2],
  [9.7, 84.8],
  [18.1, 90.4],
  [55.2, 80.8],
  [68, 75.5],
];
/** West edge of the glass building, where it meets the promenade. */
const INNER = [
  [61.1, 52],
  [57.4, 42.5],
  [54.2, 33.9],
  [63.4, 22.2],
  [79.7, -2.6],
  [89.1, -26.8],
  [92.2, -44.2],
  [93.6, -65.5],
];
function podium(out, detail) {
  const ring = [...WEST, ...INNER.slice(0, -1)];
  flat(out, 'deck', ring, DECK, paving);
  for (let i = 0; i + 1 < WEST.length; i++) {
    const [a, b] = [WEST[i], WEST[i + 1]],
      d = Math.hypot(b[0] - a[0], b[1] - a[1]),
      F = {
        o: [a[0], 0, a[1]],
        s: [(b[0] - a[0]) / d, 0, (b[1] - a[1]) / d],
        n: [-(b[1] - a[1]) / d, 0, (b[0] - a[0]) / d],
      };
    const glazed = i >= 31;
    if (detail && i === 29) {
      // the ring road leaves the podium here
      wall(out, 'deck', F, 0, d, BASE, DECK, 0, paving, [
        {
          s: 6.6,
          half: 3.4,
          sill: BASE,
          spring: 4.6,
          depth: 3,
          open: true,
          back: ['glass', shade],
          side: ['deck', stairTint],
        },
      ]);
    } else panel(out, 'deck', F, 0, d, BASE, glazed ? 0.6 : DECK, 0, paving);
    if (glazed) {
      panel(out, 'glass', F, 0, d, 0.6, DECK - 0.8, 0, glassTint);
      panel(out, 'deck', F, 0, d, DECK - 0.8, DECK, 0, paving);
      if (detail > 1)
        for (let s = 1.5; s < d; s += 3)
          slab(
            out,
            'metal',
            F,
            [s - 0.06, s + 0.06],
            [0.6, DECK - 0.8],
            [0, 0.12],
            louverTint,
            'btu',
          );
    }
    if (!detail) continue;
    // railing
    const post = detail > 1 ? 3 : 12,
      n = Math.max(1, Math.round(d / post));
    slab(out, 'metal', F, [0, d], [DECK + 1.02, DECK + 1.1], [-0.3, -0.2], white, '');
    if (detail < 2) continue;
    slab(out, 'metal', F, [0, d], [DECK + 0.5, DECK + 0.55], [-0.28, -0.23], eaveTint, 'u');
    for (let k = 0; k < n; k++)
      slab(
        out,
        'metal',
        F,
        [(k * d) / n, (k * d) / n + 0.07],
        [DECK, DECK + 1.02],
        [-0.29, -0.22],
        eaveTint,
        'tu',
      );
  }
}
/**
 * The glass building beside the stairs: three wedges, each behind and above the one before, under white bands.
 * `front` holds plan points with the height of the band's top edge; the first wedge starts at the head of the stairs.
 */
const WEDGES = [
  {
    front: [
      [61.1, 52, 5.5],
      [79.1, 41, 5.8],
      [94.4, 30.3, 6],
      [109.7, 19.6, 6.2],
    ],
    back: [
      [59.6, 48.2],
      [77.2, 38.2],
      [92, 27.2],
      [107.2, 15.9],
    ],
    band: 0.8,
    turn: 2.6,
  },
  {
    front: [
      [59.6, 48.2, 6],
      [77.2, 38.2, 6.5],
      [92, 27.2, 7],
      [107.2, 15.9, 7.5],
      [115.6, 9.4, 7.7],
      [122.3, 2.4, 7.9],
    ],
    back: [
      [57.4, 42.5],
      [74.4, 33.8],
      [88.6, 22.6],
      [101.4, 10.6],
      [107.4, 2.4],
      [112.8, -12],
    ],
    band: 0.85,
    turn: 3,
  },
  {
    front: [
      [57.4, 42.5, 6.9],
      [74.4, 33.8, 7.6],
      [88.6, 22.6, 8.4],
      [101.4, 10.6, 9.1],
      [107.4, 2.4, 9.6],
      [112.8, -12, 10.2],
      [118.6, -20.6, 10.6],
      [123.5, -29, 10.7],
      [115, -38, 9.6],
      [104, -51.5, 7],
      [93.6, -65.5, 5.7],
    ],
    back: [
      [54.2, 33.9],
      [60, 26.5],
      [63.4, 22.2],
      [73.6, 6.7],
      [79.7, -2.6],
      [86.1, -19],
      [87.8, -23.5],
      [89.1, -26.8],
      [90.8, -36],
      [92.2, -44.2],
      [92.9, -55],
    ],
    band: 0.85,
    turn: 0,
  },
];
function terraces(out, detail) {
  for (const { front, back, band, turn } of WEDGES) {
    const n = front.length,
      side = front.slice(0, -1).map((a, i) => {
        const b = front[i + 1],
          d = Math.hypot(b[0] - a[0], b[1] - a[1]);
        return [-(b[1] - a[1]) / d, (b[0] - a[0]) / d];
      });
    const face = (i) => {
      const [p, q] = [side[Math.max(0, i - 1)], side[Math.min(n - 2, i)]],
        m = [p[0] + q[0], p[1] + q[1]],
        k = 2 / (m[0] ** 2 + m[1] ** 2);
      return [m[0] * k, m[1] * k];
    };
    const v = (i, d, y) => [front[i][0] + face(i)[0] * d, y, front[i][1] + face(i)[1] * d],
      w = (i, y) => [back[i][0], y, back[i][1]];
    for (let i = 0; i + 1 < n; i++) {
      const j = i + 1,
        [yi, yj] = [front[i][2], front[j][2]],
        f = [side[i][0], 0, side[i][1]];
      quad(
        out,
        'glass',
        v(i, 0, BASE),
        v(j, 0, BASE),
        v(j, 0, yj - band),
        v(i, 0, yi - band),
        f,
        glassTint,
      );
      quad(
        out,
        'metal',
        v(i, 0.35, yi - band),
        v(j, 0.35, yj - band),
        v(j, 0.35, yj),
        v(i, 0.35, yi),
        f,
        white,
      );
      quad(
        out,
        'metal',
        v(i, 0, yi - band),
        v(j, 0, yj - band),
        v(j, 0.35, yj - band),
        v(i, 0.35, yi - band),
        DOWN,
        white,
      );
      quad(
        out,
        'roof',
        w(i, yi - 0.03),
        w(j, yj - 0.03),
        v(j, 0.35, yj),
        v(i, 0.35, yi),
        UP,
        eaveTint,
      );
      if (!turn)
        quad(
          out,
          'glass',
          w(i, DECK - 0.4),
          w(j, DECK - 0.4),
          w(j, yj - 0.03),
          w(i, yi - 0.03),
          neg(f),
          glassTint,
        );
      if (detail > 1) {
        const d = Math.hypot(front[j][0] - front[i][0], front[j][1] - front[i][1]),
          k = Math.round(d / 2.6);
        for (let q = 1; q < k; q++) {
          const t = q / k,
            o = [mix(front[i][0], front[j][0], t), 0, mix(front[i][1], front[j][1], t)];
          slab(
            out,
            'metal',
            { o, s: [side[i][1], 0, -side[i][0]], n: f },
            [-0.05, 0.05],
            [BASE, mix(yi, yj, t) - band],
            [0, 0.12],
            louverTint,
            'btu',
          );
        }
      }
    }
    const l = n - 1,
      e = [side[l - 1][1], -side[l - 1][0]],
      y = front[l][2];
    quad(
      out,
      'metal',
      v(l, 0, y - band),
      v(l, 0.35, y - band),
      v(l, 0.35, y),
      v(l, 0, y),
      [e[0], 0, e[1]],
      white,
    );
    if (front[0][0] < 61)
      quad(
        out,
        'metal',
        w(0, DECK),
        v(0, 0.35, DECK),
        v(0, 0.35, front[0][2]),
        w(0, front[0][2] - 0.03),
        [-0.9, 0, 0.4],
        white,
      );
    if (!turn) {
      quad(
        out,
        'glass',
        v(l, 0, BASE),
        w(l, BASE),
        w(l, y - 0.03),
        v(l, 0.35, y),
        [-0.6, 0, -0.8],
        glassTint,
      );
      continue;
    }
    quad(
      out,
      'metal',
      v(l, 0, BASE),
      w(l, BASE),
      w(l, y - 0.03),
      v(l, 0, y),
      [e[0], 0, e[1]],
      [0.3, 0.32, 0.34],
    );
    if (!detail) continue;
    // the band bends down to the ground at the end of the wedge
    const steps = detail > 1 ? 5 : 2,
      outer = [],
      inner = [];
    for (let i = 0; i <= steps; i++) {
      const t = (i / steps) * 90 * DEG;
      outer.push([0.35 - turn + turn * Math.sin(t), y - turn + turn * Math.cos(t)]);
      inner.push([
        0.35 - turn + (turn - band) * Math.sin(t),
        y - turn + (turn - band) * Math.cos(t),
      ]);
    }
    outer.push([-0.6, -1.2]);
    inner.push([-0.6 - band, -1.2]);
    const q = ([s0, h], d) => [
      front[l][0] + e[0] * s0 + side[l - 1][0] * d,
      h,
      front[l][1] + e[1] * s0 + side[l - 1][1] * d,
    ];
    for (let i = 0; i + 1 < outer.length; i++) {
      quad(
        out,
        'metal',
        q(outer[i], 0.42),
        q(outer[i + 1], 0.42),
        q(inner[i + 1], 0.42),
        q(inner[i], 0.42),
        [side[l - 1][0], 0, side[l - 1][1]],
        white,
      );
      quad(
        out,
        'metal',
        q(inner[i], 0),
        q(inner[i + 1], 0),
        q(inner[i + 1], 0.42),
        q(inner[i], 0.42),
        [-e[0], -0.5, -e[1]],
        white,
      );
      quad(
        out,
        'metal',
        q(outer[i], -0.3),
        q(outer[i + 1], -0.3),
        q(outer[i + 1], 0.42),
        q(outer[i], 0.42),
        [e[0], 0.5, e[1]],
        white,
      );
    }
  }
}
/** Three flights between the mapped corners of the stairs, and a few more steps where the plaza falls away. */
function stairs(out, detail) {
  const [TL, TR, BR, BL] = [
      [68, 75.5],
      [61.1, 52],
      [79.1, 41],
      [89.2, 62.9],
    ],
    at4 = (r, w, y) => [
      mix(mix(TL[0], TR[0], w), mix(BL[0], BR[0], w), r),
      y,
      mix(mix(TL[1], TR[1], w), mix(BL[1], BR[1], w), r),
    ],
    down = [0.86, 0, -0.51],
    low = -0.9,
    flights = [
      [0, 0.24, DECK, 3.33, 11],
      [0.333, 0.573, 3.33, 1.67, 11],
      [0.667, 0.907, 1.67, 0, 11],
      [1, 1.09, 0, low, 6],
    ],
    levels = [];
  flights.forEach(([r0, r1, y0, y1, treads], f) => {
    const steps = detail > 1 ? treads : 1;
    levels.push([r0, y0], [r1, y1]);
    for (let i = 0; i < steps; i++) {
      const [p, q] = [mix(r0, r1, i / steps), mix(r0, r1, (i + 1) / steps)],
        [h0, h1] = [mix(y0, y1, i / steps), mix(y0, y1, (i + 1) / steps)];
      if (steps > 1) {
        quad(
          out,
          'deck',
          at4(p, 0, h0),
          at4(p, 1, h0),
          at4(p, 1, h1),
          at4(p, 0, h1),
          down,
          i ? stairTint : white,
        );
        quad(
          out,
          'deck',
          at4(p, 0, h1),
          at4(p, 1, h1),
          at4(q, 1, h1),
          at4(q, 0, h1),
          UP,
          stairTint,
        );
      } else
        quad(
          out,
          'deck',
          at4(p, 0, h0),
          at4(p, 1, h0),
          at4(q, 1, h1),
          at4(q, 0, h1),
          [down[0], 1, down[2]],
          stairTint,
        );
    }
    const next = flights[f + 1]?.[0];
    if (next)
      quad(
        out,
        'deck',
        at4(r1, 0, y1),
        at4(r1, 1, y1),
        at4(next, 1, y1),
        at4(next, 0, y1),
        UP,
        paving,
      );
  });
  quad(
    out,
    'deck',
    at4(1.09, 0, low),
    at4(1.09, 1, low),
    at4(1.09, 1, BASE),
    at4(1.09, 0, BASE),
    down,
    paving,
  );
  // side walls with a white cap; the glass building stands against the north one
  for (const [wo, wi, o] of [
    [-0.03, 0, [0.28, 0, 0.96]],
    [1.012, 0.985, [-0.35, 0, -0.94]],
  ]) {
    for (let i = 0; i + 1 < levels.length; i++) {
      const [[r0, y0], [r1, y1]] = [levels[i], levels[i + 1]],
        rail = 0.95;
      quad(
        out,
        'deck',
        at4(r0, wo, BASE),
        at4(r1, wo, BASE),
        at4(r1, wo, y1 + rail),
        at4(r0, wo, y0 + rail),
        o,
        stairTint,
      );
      quad(
        out,
        'deck',
        at4(r0, wi, y0 - 0.5),
        at4(r1, wi, y1 - 0.5),
        at4(r1, wi, y1 + rail),
        at4(r0, wi, y0 + rail),
        neg(o),
        stairTint,
      );
      quad(
        out,
        'metal',
        at4(r0, wo, y0 + rail),
        at4(r1, wo, y1 + rail),
        at4(r1, wi, y1 + rail),
        at4(r0, wi, y0 + rail),
        UP,
        white,
      );
    }
    quad(
      out,
      'deck',
      at4(1.09, wo, BASE),
      at4(1.09, wi, BASE),
      at4(1.09, wi, low + 0.95),
      at4(1.09, wo, low + 0.95),
      down,
      stairTint,
    );
    quad(
      out,
      'deck',
      at4(0, wo, BASE),
      at4(0, wi, BASE),
      at4(0, wi, DECK + 0.95),
      at4(0, wo, DECK + 0.95),
      neg(down),
      stairTint,
    );
  }
}
/** The bird over the stairs: a tail that curls round to the upper left, a neck rising to the right and a wing below. */
function emblem(out, detail) {
  const c = onOutline(42.9),
    foot = wallAt(c, 0.36),
    head = wallAt(c, 0.7),
    up = unit(sub(head, foot)),
    right = unit([-c.inner[1], 0, c.inner[0]]),
    face = unit(cross(right, up)),
    n = dot(face, [-c.inner[0], 0, -c.inner[1]]) > 0 ? face : neg(face),
    mid = foot.map((v, i) => (v + head[i]) / 2 + n[i] * 0.42),
    p = ([s, h], d = 0) => mid.map((v, i) => v + right[i] * s + up[i] * h + n[i] * d);
  const sweep = (pts, d, tint) => {
    // pts: [x, y, half width, bearing of the width]
    for (let i = 0; i + 1 < pts.length; i++) {
      const e = ([x, y, w, a], k) => [x + k * w * Math.cos(a * DEG), y + k * w * Math.sin(a * DEG)];
      quad(
        out,
        'emblem',
        p(e(pts[i], -1), d),
        p(e(pts[i], 1), d),
        p(e(pts[i + 1], 1), d),
        p(e(pts[i + 1], -1), d),
        n,
        tint,
      );
    }
  };
  const arc = (r, a0, a1, w, steps, cx = 0, cy = 0) =>
    Array.from({ length: steps + 1 }, (_, i) => {
      const t = i / steps,
        a = mix(a0, a1, t);
      return [
        cx + r * Math.cos(a * DEG),
        cy + r * Math.sin(a * DEG),
        w * Math.sin(Math.PI * Math.min(1, 0.06 + 0.94 * t)) + 0.05,
        a,
      ];
    });
  const k = detail > 1 ? 10 : 5;
  sweep(arc(2.8, 50, 290, 1.15, k, -0.5, 0.6), 0, navy);
  sweep(
    [
      [-3, -1.2, 0.25, 60],
      [-1.2, -1.9, 0.65, 80],
      [0.8, -1.4, 0.75, 110],
      [2.3, 0.2, 0.55, 140],
      [3.2, 2.2, 0.35, 160],
      [4.2, 3.2, 0.05, 130],
    ],
    0.05,
    blue,
  );
  sweep(arc(3.35, 190, 338, 1, k, 0.1, -0.7), 0.03, blue);
}

export function buildMaster(out) {
  shell(out, 84, 2);
  podium(out, 2);
  terraces(out, 2);
  stairs(out, 2);
  emblem(out, 2);
}
export function buildDistrict(out) {
  shell(out, 52, 1);
  podium(out, 1);
  terraces(out, 1);
  stairs(out, 1);
  emblem(out, 1);
}
export function buildSkyline(out) {
  shell(out, 30, 0);
  podium(out, 0);
  terraces(out, 0);
  stairs(out, 0);
}
