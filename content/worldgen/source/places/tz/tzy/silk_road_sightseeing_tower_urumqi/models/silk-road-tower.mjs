/**
 * Silk Road Sightseeing Tower on the International Grand Bazaar of Urumqi, in map axes: +X east, +Z south, meters,
 * origin on the axis at plaza level. The diameter at the foot is the mapped circle (OpenStreetMap way 1408952313, 11 m);
 * the heights were read from three open photographs whose viewpoints were solved against that diameter.
 */
export const surfaces = {
  brick: { slot: 'wall', graph: 'brick', roughness: 0.92 },
  check: { slot: 'wall', graph: 'stone_checker_fine', roughness: 0.94 },
  stone: { slot: 'foundation', graph: 'stone_drywall', roughness: 0.94 },
  clay: { slot: 'trim', graph: 'stucco', roughness: 0.88 },
  glass: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'Dark gallery and stair windows',
    roughness: 0.3,
  },
};
/** A color seen on the building, as sRGB bytes, divided by the mean of the texture it is multiplied with. */
const paint = (rgb, mean = [1, 1, 1]) => rgb.map((v, i) => Math.min(1, (v / 255) ** 2.2 / mean[i]));
const BRICK = [0.62, 0.55, 0.51],
  CHECK = [0.57, 0.6, 0.57],
  STUCCO = [0.81, 0.77, 0.69];
const TAN = paint([171, 136, 104], BRICK),
  TANLOW = paint([146, 114, 88], BRICK),
  RIB = paint([178, 144, 112], BRICK),
  NET = paint([128, 99, 76], BRICK),
  DOTS = paint([136, 111, 90], CHECK),
  DOTSLOW = paint([118, 95, 77], CHECK),
  GRAY = paint([168, 166, 160], [0.65, 0.63, 0.56]),
  CLAY = paint([212, 150, 116], STUCCO),
  CLAYDARK = paint([184, 122, 92], STUCCO),
  WHITE = paint([236, 233, 226], STUCCO),
  WHITEDARK = paint([190, 187, 180], STUCCO),
  GLASS = paint([44, 54, 62]);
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
/** A raised band that follows an arch, from `d0` out to `d1`. */
function archBand(out, slot, F, o, width, d0, d1, tint) {
  const line = arch(o.half, o.spring, o.rise ?? 0, o.n ?? 8, o.pointed).map(([s, h]) => [
      s + o.s,
      h,
    ]),
    k = (o.half + width) / o.half,
    outer = line.map(([s, h]) => [
      o.s + (s - o.s) * k,
      o.spring + (h - o.spring) * ((o.rise + width) / o.rise),
    ]);
  const inner = [[o.s - o.half, o.foot ?? o.sill], ...line, [o.s + o.half, o.foot ?? o.sill]],
    rim = [
      [o.s - o.half - width, o.foot ?? o.sill],
      ...outer,
      [o.s + o.half + width, o.foot ?? o.sill],
    ];
  for (let i = 0; i + 1 < inner.length; i++) {
    const [a, b, c, e] = [inner[i], inner[i + 1], rim[i + 1], rim[i]];
    quad(out, slot, at(F, ...a, d1), at(F, ...b, d1), at(F, ...c, d1), at(F, ...e, d1), F.n, tint);
    const m = (c[0] + e[0]) / 2 - o.s;
    quad(
      out,
      slot,
      at(F, ...e, d0),
      at(F, ...c, d0),
      at(F, ...c, d1),
      at(F, ...e, d1),
      [F.s[0] * m, i ? 0.6 * o.half : 0, F.s[2] * m],
      tint,
    );
    quad(
      out,
      slot,
      at(F, ...a, d0),
      at(F, ...b, d0),
      at(F, ...b, d1),
      at(F, ...a, d1),
      i && i + 2 < inner.length ? look(F, o, a, b) : [F.s[0] * -m, 0, F.s[2] * -m],
      tint,
    );
  }
}
/** A turned body over [radius, height] pairs; `wave` changes the radius around it. */
function lathe(
  out,
  slot,
  [cx, cz],
  profile,
  sides,
  tint,
  { turn = 0.5, wave = null, cap = false } = {},
) {
  const p = (i, [r, y]) => {
    const a = ((i + turn) * 2 * Math.PI) / sides,
      q = wave ? r * wave(i) : r;
    return [cx + q * Math.sin(a), y, cz + q * Math.cos(a)];
  };
  for (let j = 0; j + 1 < profile.length; j++) {
    const [a, b] = [profile[j], profile[j + 1]];
    for (let i = 0; i < sides; i++) {
      const t = ((i + turn + 0.5) * 2 * Math.PI) / sides,
        rise = b[1] - a[1],
        out3 = [Math.sin(t) * rise, a[0] - b[0], Math.cos(t) * rise];
      quad(out, slot, p(i, a), p(i + 1, a), p(i + 1, b), p(i, b), out3, tint);
    }
  }
  const last = profile[profile.length - 1];
  if (cap)
    for (let i = 1; i + 1 < sides; i++)
      tri(out, slot, p(0, last), p(i, last), p(i + 1, last), UP, tint);
}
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
/** Shaft radius over height: a straight taper from the mapped foot. */
const shaft = (y) => 5.5 - 0.0236 * y;
const DRUM = 5.55,
  RIM = 8.05;
/** Bearing (degrees, 0 is +Z, 90 is +X) of the first of five window columns, read from two photographs. */
const FIRST = -97;

const pt = (deg, r, y) => [r * Math.sin(deg * DEG), y, r * Math.cos(deg * DEG)];
/** Rows of pointed cells, each row stepping out over the one below: the crown and the corbel ring. */
function cells(out, slot, rows, count, light, dark) {
  const step = 360 / count;
  rows.slice(0, -1).forEach(([r0, y0], j) => {
    const [r1, y1] = rows[j + 1],
      turn = j % 2 ? step / 2 : 0,
      deep = r0 - 0.02,
      ym = y0 + (y1 - y0) * 0.45;
    for (let i = 0; i < count; i++) {
      const c = turn + i * step,
        n = pt(c, 1, 0),
        L = c - step / 2,
        R = c + step / 2,
        // The lip of a cell hangs forward and ends in a point; its flanks fall back to the row behind.
        tip = pt(c, r0 + (r1 - r0) * 0.35, y0),
        a = pt(L, r1, ym),
        b = pt(R, r1, ym),
        t0 = pt(L, r1, y1),
        t1 = pt(R, r1, y1);
      quad(out, slot, a, b, t1, t0, n, light);
      tri(out, slot, a, tip, b, [n[0], -0.4, n[2]], light);
      const la = pt(L, deep, y0),
        lb = pt(R, deep, y0);
      tri(out, slot, a, la, tip, [n[0], -1, n[2]], dark);
      tri(out, slot, b, lb, tip, [n[0], -1, n[2]], dark);
      tri(out, slot, la, lb, tip, DOWN, dark);
    }
  });
}
/** Pointed window in a stepped brick frame. */
function niche(out, deg, y, w, h, r, detail) {
  const F = frame(0, 0, deg);
  F.o = pt(deg, r, 0);
  const line = [
    [-w / 2, 0],
    [-w / 2, h * 0.62],
    [0, h],
    [w / 2, h * 0.62],
    [w / 2, 0],
  ].map(([s, v]) => at(F, s, y + v, 0.09));
  tri(out, 'glass', line[0], line[1], line[2], F.n, GLASS);
  tri(out, 'glass', line[0], line[2], line[3], F.n, GLASS);
  tri(out, 'glass', line[0], line[3], line[4], F.n, GLASS);
  if (detail < 2) return;
  for (const k of [-1, 1])
    slab(
      out,
      'brick',
      F,
      [k * (w / 2 + 0.16) - 0.14, k * (w / 2 + 0.16) + 0.14],
      [y - 0.35, y + h * 0.75],
      [-0.2, 0.17],
      RIB,
      'b',
    );
  slab(
    out,
    'brick',
    F,
    [-w / 2 - 0.02, w / 2 + 0.02],
    [y - 0.35, y - 0.05],
    [-0.2, 0.15],
    RIB,
    'blr',
  );
  slab(out, 'brick', F, [-w * 0.42, w * 0.42], [y + h * 1.02, y + h * 1.3], [-0.2, 0.17], RIB, 'b');
  for (const k of [-1, 1])
    slab(
      out,
      'brick',
      F,
      [k * w * 0.45 - 0.12, k * w * 0.45 + 0.12],
      [y + h * 0.75, y + h * 1.05],
      [-0.2, 0.17],
      RIB,
      'bu',
    );
}
/** Rosette of eight petals laid in dark brick. */
function rosette(out, deg, y, r0, R) {
  const F = frame(0, 0, deg);
  F.o = pt(deg, r0, 0);
  for (let i = 0; i < 8; i++) {
    const a = i * 45 * DEG,
      p = (q, k) =>
        at(F, q * Math.cos(a) - k * Math.sin(a), y + q * Math.sin(a) + k * Math.cos(a), 0.06);
    quad(
      out,
      'brick',
      p(R * 0.2, 0),
      p(R * 0.62, -R * 0.2),
      p(R, 0),
      p(R * 0.62, R * 0.2),
      F.n,
      NET,
    );
  }
}
/** Bands of the shaft from the plaza up: [top height, slot, tint]. */
const BANDS = [
  [6.3, 'stone', GRAY],
  [10.5, 'brick', TANLOW],
  [18.1, 'check', DOTSLOW],
  [20.1, 'brick', TAN],
  [26.1, 'check', DOTS],
  [31.5, 'brick', TAN],
  [41, 'brick', NET],
  [41.3, 'brick', TAN],
  [42.6, 'check', DOTS],
  [43.4, 'brick', TAN],
];
function tower(out, detail) {
  const n = detail > 1 ? 40 : detail ? 20 : 12;
  let y = -2;
  for (const [top, slot, tint] of BANDS) {
    const bump = slot === 'check' && detail > 1 ? 0.05 : slot === 'stone' ? 0.12 : 0;
    lathe(
      out,
      slot,
      [0, 0],
      [
        ...(bump ? [[shaft(y) - 0.02, y]] : []),
        [shaft(y) + bump, y],
        [shaft(top) + bump, top],
        ...(bump ? [[shaft(top), top + 0.01]] : []),
      ],
      n,
      tint,
    );
    y = top;
  }
  // Diamond net of raised brick on the upper band.
  if (detail > 1) {
    const N = 20,
      rows = 7,
      h = 9.1 / rows,
      half = 180 / N,
      w = 0.75;
    for (let i = 0; i < N; i++)
      for (let j = 0; j < rows; j++)
        for (const k of [-1, 1]) {
          const y0 = 31.7 + j * h,
            a0 = i * 2 * half + (j % 2 ? half : 0),
            a1 = a0 + k * half,
            m = pt((a0 + a1) / 2, 1, 0),
            p = (deg, s, v) => pt(deg + s, shaft(v) + (k > 0 ? 0.1 : 0.135), v);
          quad(
            out,
            'brick',
            p(a0, -w, y0),
            p(a0, w, y0),
            p(a1, w, y0 + h),
            p(a1, -w, y0 + h),
            m,
            RIB,
          );
        }
    for (let i = 0; i < 10; i++) rosette(out, FIRST + i * 36, 28.0, shaft(28) + 0.01, 0.85);
  }
  if (detail)
    for (let i = 0; i < 5; i++)
      for (const [v, h] of [
        [11.6, 2.1],
        [20.5, 1.9],
        [30, 1.7],
        [38.9, 1.6],
      ])
        niche(out, FIRST + i * 72, v, 0.85, h, shaft(v) + (detail > 1 ? 0.12 : 0.05), detail);

  // Corbel ring, plain drum, gallery with fifteen arched windows between pilasters.
  const ring = [
    [4.45, 43.4],
    [4.85, 44.15],
    [5.2, 44.9],
    [DRUM, 45.7],
  ];
  if (detail > 1) cells(out, 'clay', ring, 36, CLAY, CLAYDARK);
  else lathe(out, 'clay', [0, 0], [ring[0], ring[3]], n, CLAYDARK);
  lathe(
    out,
    'clay',
    [0, 0],
    [...(detail > 1 ? [[DRUM - 0.06, 45.62]] : []), [DRUM, 45.7], [DRUM, detail ? 48.2 : 52.6]],
    n,
    CLAY,
  );
  if (detail) {
    const N = 15,
      R = DRUM - 0.12;
    if (detail > 1)
      lathe(
        out,
        'clay',
        [0, 0],
        [
          [DRUM, 48.2],
          [DRUM + 0.1, 48.25],
          [DRUM + 0.1, 48.45],
          [R, 48.45],
        ],
        n,
        CLAY,
      );
    for (let i = 0; i < N; i++) {
      const deg = FIRST + 9 + i * 24,
        F = frame(0, 0, deg),
        half = R * Math.tan(12 * DEG);
      F.o = pt(deg, R, 0);
      const o = {
        s: 0,
        half: 0.68,
        sill: 48.7,
        spring: 50.6,
        rise: 0.85,
        n: detail > 1 ? 6 : 4,
        pointed: true,
        depth: 0.35,
        back: ['glass', GLASS],
        side: ['clay', CLAYDARK],
      };
      wall(out, 'clay', F, -half, half, 48.2, 52.6, 0, CLAY, [o]);
      if (detail < 2) continue;
      archBand(out, 'clay', F, o, 0.14, -0.05, 0.08, CLAYDARK);
      slab(out, 'clay', F, [-0.68, 0.68], [49.35, 49.42], [-0.3, -0.24], WHITE, 'blr');
      const E = frame(0, 0, deg + 12);
      E.o = pt(deg + 12, R / Math.cos(12 * DEG), 0);
      slab(out, 'clay', E, [-0.2, 0.2], [48.4, 52.6], [-0.2, 0.14], CLAY, 'btu');
    }
  } else
    lathe(
      out,
      'glass',
      [0, 0],
      [
        [DRUM + 0.08, 49.1],
        [DRUM + 0.08, 51],
      ],
      n,
      paint([128, 102, 86]),
    );

  // White flaring crown with a round rim, roof, cupola and mast.
  const crown = [
    [5.5, 52.3],
    [6.15, 53.25],
    [6.8, 54.1],
    [7.4, 54.95],
    [7.85, 55.7],
  ];
  if (detail > 1) {
    cells(out, 'clay', crown, 40, WHITE, WHITEDARK);
    lathe(
      out,
      'clay',
      [0, 0],
      [
        [5.4, 52.45],
        [5.6, 52.45],
      ],
      n,
      WHITEDARK,
    );
  } else
    lathe(
      out,
      'clay',
      [0, 0],
      detail
        ? [
            [5.45, 52.4],
            [6.9, 54.1],
            [7.85, 55.7],
          ]
        : [
            [5.45, 52.4],
            [7.85, 55.7],
          ],
      n,
      WHITE,
    );
  lathe(
    out,
    'clay',
    [0, 0],
    detail
      ? [
          ...(detail > 1 ? [[7.76, 55.62]] : []),
          [7.85, 55.7],
          [RIM, 55.9],
          [RIM, 56.65],
          [RIM - 0.12, 56.8],
          [RIM - 0.45, 56.8],
          [RIM - 0.45, 56.2],
        ]
      : [
          [7.85, 55.7],
          [RIM, 56.8],
        ],
    n,
    WHITE,
  );
  const roof = detail ? 56.2 : 56.8;
  flat(
    out,
    'clay',
    Array.from({ length: n }, (_, i) => {
      const a = pt(((i + 0.5) * 360) / n, detail ? RIM - 0.45 : RIM, 0);
      return [a[0], a[2]];
    }),
    roof,
    WHITEDARK,
  );
  if (!detail) return;
  lathe(
    out,
    'clay',
    [0, 0],
    [
      [1.5, 56.1],
      [1.5, 57.4],
      [1.7, 57.5],
      [1.35, 58.1],
      [0.7, 58.6],
      [0.03, 58.8],
    ],
    detail > 1 ? 12 : 8,
    CLAY,
  );
  if (detail > 1)
    lathe(
      out,
      'glass',
      [0, 0],
      [
        [0.06, 58.7],
        [0.05, 60.9],
        [0.01, 61],
      ],
      5,
      paint([120, 122, 126]),
    );
}

export function buildMaster(out) {
  tower(out, 2);
}
export function buildDistrict(out) {
  tower(out, 1);
}
export function buildSkyline(out) {
  tower(out, 0);
}
