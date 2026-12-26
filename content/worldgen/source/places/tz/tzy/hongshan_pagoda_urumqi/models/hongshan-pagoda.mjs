/**
 * Hongshan Pagoda, Urumqi: a solid six-sided brick tower of nine tiers on the edge of the Red Hill cliff.
 * One face looks to +Z, meters, origin on the axis at the foot of the plinth. Total height as published (10.5 m);
 * the tiers were read from a distant level photograph and compared with two photographs taken beside the tower.
 */
export const surfaces = {
  brick: { slot: 'wall', graph: 'brick', roughness: 0.94 },
  rock: { slot: 'foundation', graph: 'stone_granite', roughness: 0.96 },
  steel: { slot: 'trim', graph: 'metal_painted', roughness: 0.6, metallic: 0.1 },
};
/** A color seen on the building, as sRGB bytes, divided by the mean of the texture it is multiplied with. */
const paint = (rgb, mean = [1, 1, 1]) => rgb.map((v, i) => Math.min(1, (v / 255) ** 2.2 / mean[i]));
const BRICK = [0.62, 0.55, 0.51];
const RED = paint([172, 90, 72], BRICK),
  PALE = paint([184, 106, 86], BRICK),
  DARK = paint([112, 56, 46], BRICK),
  DUST = paint([164, 104, 84], BRICK),
  ROCK = paint([134, 118, 104], [0.7, 0.7, 0.7]),
  ROCK2 = paint([112, 98, 88], [0.7, 0.7, 0.7]),
  FENCE = paint([150, 52, 44], [0.91, 0.91, 0.91]);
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
/** Tiers from the ground up: [top edge of the cornice, corner radius of the wall, corner radius of the cornice]. */
const TIERS = [
  [1.72, 1.9, 2.1],
  [2.76, 1.68, 1.89],
  [3.8, 1.49, 1.7],
  [4.82, 1.32, 1.5],
  [5.8, 1.27, 1.45],
  [6.75, 1.1, 1.29],
  [7.68, 0.98, 1.19],
  [8.6, 0.89, 1.09],
  [9.5, 0.78, 0.96],
];
const PLINTH = 0.5,
  TOP = 10.5;
const hex = (profile, out, slot, tint) => lathe(out, slot, [0, 0], profile, 6, tint);
/** Corner i of the hexagon with a face toward +Z. */
const corner = (i, r, y) => {
  const a = (i + 0.5) * 60 * DEG;
  return [r * Math.sin(a), y, r * Math.cos(a)];
};
/** Row of bricks set on edge under a cornice: small wedges along each side. */
function sawtooth(out, r, y, detail) {
  const apothem = r * Math.cos(30 * DEG);
  for (let i = 0; i < 6; i++) {
    const F = frame(0, 0, i * 60),
      n = Math.max(4, Math.round(r / 0.27)),
      w = r / n;
    panel(out, 'brick', F, -r / 2, r / 2, y, y + 0.09, apothem - 0.02, DARK);
    if (detail < 2) continue;
    for (let k = 0; k < n; k++) {
      const s = -r / 2 + (k + 0.5) * w,
        [a, b, c] = [
          [s - w * 0.36, 0],
          [s + w * 0.36, 0],
          [s, 0.075],
        ],
        p = ([q, d], h) => at(F, q, h, apothem - 0.02 + d);
      quad(
        out,
        'brick',
        p(a, y),
        p(c, y),
        p(c, y + 0.09),
        p(a, y + 0.09),
        [F.n[0] - F.s[0], 0, F.n[2] - F.s[2]],
        PALE,
      );
      quad(
        out,
        'brick',
        p(c, y),
        p(b, y),
        p(b, y + 0.09),
        p(c, y + 0.09),
        [F.n[0] + F.s[0], 0, F.n[2] + F.s[2]],
        RED,
      );
      tri(out, 'brick', p(a, y), p(b, y), p(c, y), DOWN, DARK);
    }
  }
}
function pagoda(out, detail) {
  // Plinth in two steps.
  hex(
    [
      [2.42, -0.5],
      [2.42, 0.22],
      [2.2, 0.24],
      [2.2, PLINTH],
      [TIERS[0][1], PLINTH + 0.02],
    ],
    out,
    'brick',
    DUST,
  );
  TIERS.forEach(([y, wall, edge], i) => {
    const foot = i ? TIERS[i - 1][0] + 0.09 : PLINTH,
      next = i + 1 < TIERS.length ? TIERS[i + 1][1] : 0.7,
      under = y - 0.36;
    hex(
      [
        [wall, foot],
        [wall, detail > 1 ? under - 0.09 : under],
      ],
      out,
      'brick',
      RED,
    );
    if (detail > 1) {
      sawtooth(out, wall, under - 0.09, detail);
      // Four stepped courses.
      const step = (edge - wall) / 4,
        line = [[wall - 0.03, under]];
      for (let k = 1; k <= 4; k++)
        line.push([wall + step * k, under + 0.075 * (k - 1)], [wall + step * k, under + 0.075 * k]);
      hex(line, out, 'brick', RED);
      hex(
        [
          [edge, under + 0.3],
          [edge + 0.02, y - 0.05],
          [edge - 0.01, y],
          [next, y + 0.1],
        ],
        out,
        'brick',
        PALE,
      );
    } else
      hex(
        detail
          ? [
              [wall, under],
              [edge, y - 0.05],
              [next, y + 0.1],
            ]
          : [
              [wall, under],
              [edge, y - 0.02],
              [next, y + 0.1],
            ],
        out,
        'brick',
        detail ? RED : RED,
      );
  });
  // Domed cap, six-sided.
  const cap =
    detail > 1
      ? [
          [0.7, 9.6],
          [0.69, 9.85],
          [0.62, 10.08],
          [0.5, 10.28],
          [0.33, 10.42],
          [0.16, TOP],
        ]
      : [
          [0.7, 9.6],
          [0.62, 10.08],
          [0.16, TOP],
        ];
  hex(cap, out, 'brick', DUST);
  flat(
    out,
    'brick',
    Array.from({ length: 6 }, (_, i) => {
      const p = corner(i, 0.16, 0);
      return [p[0], p[2]];
    }),
    TOP,
    DUST,
  );
  if (detail > 1) {
    // Blind arched niche on the third tier, on the west side.
    const F = frame(0, 0, 240),
      d = TIERS[2][1] * Math.cos(30 * DEG);
    archBand(
      out,
      'brick',
      F,
      { s: -0.1, half: 0.13, sill: 2.95, spring: 3.12, rise: 0.12, n: 6 },
      0.05,
      d - 0.01,
      d + 0.035,
      PALE,
    );
  }
}
/** Red steel fence with wire mesh on a low curb, six panels. */
function fence(out, detail) {
  const R = 3.15,
    H = 2.05;
  hex(
    [
      [R + 0.14, -0.6],
      [R + 0.14, 0.12],
      [2.3, 0.14],
    ],
    out,
    'rock',
    ROCK,
  );
  if (!detail) return;
  for (let i = 0; i < 6; i++) {
    const F = frame(0, 0, i * 60),
      d = R * Math.cos(30 * DEG),
      half = R / 2;
    const p = corner(i, R, 0);
    lathe(
      out,
      'steel',
      [p[0], p[2]],
      [
        [0.07, 0.1],
        [0.07, H + 0.08],
        [0, H + 0.1],
      ],
      4,
      FENCE,
    );
    for (const y of detail > 1 ? [0.2, H - 0.06] : [H - 0.06])
      slab(out, 'steel', F, [-half, half], [y, y + 0.06], [d - 0.03, d + 0.03], FENCE, 'lr');
    if (detail < 2) continue;
    slab(out, 'steel', F, [-0.02, 0.02], [0.26, H - 0.06], [d - 0.02, d + 0.02], FENCE, 'tu');
    // Wire mesh, drawn wider apart than the real one.
    const h0 = 0.26,
      h1 = H - 0.06,
      w = 0.008;
    for (const k of [1, -1])
      for (let c = -half - (h1 - h0); c < half + (h1 - h0); c += 0.24) {
        const s0 = k > 0 ? c : c + (h1 - h0),
          at0 = (h) => s0 + k * (h - h0),
          cut = (s) => h0 + (s - s0) / k,
          lo = Math.max(h0, Math.min(cut(-half), cut(half))),
          hi = Math.min(h1, Math.max(cut(-half), cut(half)));
        if (hi - lo < 0.08) continue;
        const D = d + 0.004 * k;
        for (const n of [F.n, neg(F.n)])
          quad(
            out,
            'steel',
            at(F, at0(lo) - w, lo, D),
            at(F, at0(lo) + w, lo, D),
            at(F, at0(hi) + w, hi, D),
            at(F, at0(hi) - w, hi, D),
            n,
            FENCE,
          );
      }
  }
}
/** The rock under the tower: broken faces that widen downward and carry the curb over the slope of the hill. */
function crag(out, detail) {
  const n = detail ? 14 : 8,
    rows = detail
      ? [
          [3.45, -0.02],
          [4.1, -0.9],
          [4.9, -2.2],
          [6.3, -4],
          [7.4, -6],
        ]
      : [
          [3.5, -0.02],
          [5.2, -2.5],
          [7.4, -6],
        ];
  // Fixed offsets, so that every build is the same.
  const rough = (i, j) => (Math.sin(i * 12.9898 + j * 78.233) * 43758.5453) % 1;
  const p = (i, j) => {
    const [r, y] = rows[j],
      a = (((i % n) + (j ? rough(i % n, j) * 0.25 : 0)) * 360) / n,
      q = r * (1 + (j ? 0.13 * rough((i % n) + 31, j) : 0));
    return [
      q * Math.sin(a * DEG),
      y + (j && j + 1 < rows.length ? 0.35 * rough((i % n) + 57, j) : 0),
      q * Math.cos(a * DEG),
    ];
  };
  flat(
    out,
    'rock',
    Array.from({ length: n }, (_, i) => [p(i, 0)[0], p(i, 0)[2]]),
    rows[0][1],
    ROCK,
  );
  for (let j = 0; j + 1 < rows.length; j++)
    for (let i = 0; i < n; i++) {
      const m = ((i + 0.5) * 2 * Math.PI) / n,
        look3 = [Math.sin(m), 0.5, Math.cos(m)];
      tri(out, 'rock', p(i, j), p(i + 1, j), p(i, j + 1), look3, (i + j) % 3 ? ROCK : ROCK2);
      tri(
        out,
        'rock',
        p(i + 1, j),
        p(i + 1, j + 1),
        p(i, j + 1),
        look3,
        (i + j) % 3 === 1 ? ROCK2 : ROCK,
      );
    }
}

export function buildMaster(out) {
  pagoda(out, 2);
  fence(out, 2);
  crag(out, 2);
}
export function buildDistrict(out) {
  pagoda(out, 1);
  fence(out, 1);
  crag(out, 1);
}
export function buildSkyline(out) {
  pagoda(out, 0);
  fence(out, 0);
  crag(out, 0);
}
