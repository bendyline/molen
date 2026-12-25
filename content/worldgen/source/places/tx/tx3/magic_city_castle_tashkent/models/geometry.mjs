/**
 * Magic City castle, Tashkent. +Z faces the lake, +X is the right-hand side seen from the lake, meters.
 * The plan follows the mapped outline (OpenStreetMap way 1156064841). The place and height of every tower was read
 * from three open photographs (two from the lake, one from the park behind) solved together against that outline.
 */
export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_ashlar', roughness: 0.92 },
  cream: { slot: 'trim', graph: 'plaster_lime', roughness: 0.86 },
  blue: { slot: 'roof', graph: 'tile_flat', roughness: 0.62 },
  floor: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.92 },
  glass: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'Shop glazing and lancet windows',
    roughness: 0.32,
  },
};
/** A color seen on the building, as sRGB bytes, divided by the mean of the texture it is multiplied with. */
const paint = (rgb, mean = [1, 1, 1]) => rgb.map((v, i) => Math.min(1, (v / 255) ** 2.2 / mean[i]));
const PLASTER = [0.86, 0.83, 0.73],
  ASHLAR = [0.69, 0.66, 0.6],
  TILE = [0.75, 0.68, 0.59];
const CREAM = paint([228, 207, 177], PLASTER),
  PALE = paint([238, 221, 194], PLASTER),
  SHADE = paint([196, 176, 149], PLASTER),
  /** Shaded passage behind the gate arches, as it looks from far away. */
  PASSAGE = paint([136, 128, 112], PLASTER),
  STONE = paint([134, 150, 160], ASHLAR),
  STONE2 = paint([120, 138, 150], ASHLAR),
  BLUE = paint([44, 98, 166], TILE),
  PAVE = paint([178, 174, 166], [0.71, 0.71, 0.68]),
  GLASS = paint([66, 88, 108]),
  LANCET = paint([146, 168, 184]),
  FRAME = paint([74, 78, 84]);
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
/** Walls and top over a plan polygon given in order around it. */
function prism(out, slot, ring, y0, y1, tint, { top = true, topSlot = slot, topTint = tint } = {}) {
  const area = ring.reduce((s, p, i) => {
    const q = ring[(i + 1) % ring.length];
    return s + p[0] * q[1] - q[0] * p[1];
  }, 0);
  ring.forEach((a, i) => {
    const b = ring[(i + 1) % ring.length],
      n = area > 0 ? [b[1] - a[1], 0, a[0] - b[0]] : [a[1] - b[1], 0, b[0] - a[0]];
    quad(
      out,
      slot,
      [a[0], y0, a[1]],
      [b[0], y0, b[1]],
      [b[0], y1, b[1]],
      [a[0], y1, a[1]],
      n,
      tint,
    );
  });
  if (top) flat(out, topSlot, ring, y1, topTint);
}
/** Mapped outline, [x, z], cut in runs: lake front right, right end, park side right, park side left, left end, lake front left. */
const WINGS = [
  {
    side: 1,
    front: [
      [10, 10.1],
      [15.2, 10.3],
      [20.4, 10.8],
      [28.5, 13.3],
    ],
    rear: [
      [35.2, -6.3],
      [28.3, -8.7],
      [18.3, -10.6],
      [10.4, -10.7],
    ],
  },
  {
    side: -1,
    front: [
      [-10, 10.1],
      [-15.6, 10.3],
      [-20.6, 11.2],
      [-28.7, 14.4],
    ],
    rear: [
      [-36.3, -5.3],
      [-30.2, -8.2],
      [-20.4, -10.3],
      [-11.5, -10.9],
    ],
  },
];
const FOOT = -2,
  ROOF = 8.3,
  DECK = 10.4;
const mix = (a, b, t) => a + (b - a) * t;

/** Wall frame from plan point a to b (left to right as seen from outside), s from 0 to len. */
function run(a, b) {
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]),
    F = frame(a[0], a[1], (Math.atan2(-(b[1] - a[1]), b[0] - a[0]) * 180) / Math.PI);
  return { F, len };
}
/** Small box standing in a wall frame, open below. */
const block = (out, slot, F, s, w, h0, h1, d0, d1, tint, skip = 'u') =>
  slab(out, slot, F, [s - w / 2, s + w / 2], [h0, h1], [d0, d1], tint, skip);
function merlons(out, F, s0, s1, y, h, d0, d1, step, tint) {
  const n = Math.max(1, Math.round((s1 - s0) / step));
  for (let i = 0; i < n; i++)
    block(
      out,
      'cream',
      F,
      s0 + ((i + 0.5) * (s1 - s0)) / n,
      (0.55 * (s1 - s0)) / n,
      y,
      y + h,
      d0,
      d1,
      tint,
    );
}
/** Ring of merlons on a round or polygonal tower. */
function crown(out, [x, z], r, y, h, n, w, tint, thick = 0.3) {
  for (let i = 0; i < n; i++) {
    const a = ((i + 0.5) * 360) / n;
    block(
      out,
      'cream',
      frame(x + r * Math.sin(a * DEG), z + r * Math.cos(a * DEG), a),
      0,
      w,
      y,
      y + h,
      -thick,
      0,
      tint,
    );
  }
}
/** Corbels under a ring: small boxes around a tower. */
function corbels(out, [x, z], r, y0, y1, n, w, deep, tint) {
  for (let i = 0; i < n; i++) {
    const a = ((i + 0.5) * 360) / n;
    block(
      out,
      'cream',
      frame(x + r * Math.sin(a * DEG), z + r * Math.cos(a * DEG), a),
      0,
      w,
      y0,
      y1,
      -0.05,
      deep,
      tint,
      'bt',
    );
  }
}
/** Steep roof with a flared foot, ending in a point. */
function spike(out, at2, r, y0, y1, sides, tint, turn = 0.5) {
  const h = y1 - y0;
  const line =
    sides < 7 && sides !== 4
      ? [
          [r, y0],
          [0.03, y1],
        ]
      : sides < 9
        ? [
            [r, y0],
            [r * 0.52, y0 + h * 0.34],
            [0.03, y1],
          ]
        : [
            [r, y0],
            [r * 0.76, y0 + h * 0.12],
            [r * 0.36, y0 + h * 0.52],
            [0.03, y1],
          ];
  lathe(out, 'blue', at2, line, sides, tint, { turn });
}
/**
 * Round tower with a corbelled ring, a pale drum and a blue cone.
 * r shaft radius, y0 foot, ring [corbel foot, ring foot, ring top], drum top, tip.
 */
function roundTower(out, p, { r, y0, ring, drum, tip }, detail) {
  const n = detail > 1 ? 12 : detail ? 7 : 5,
    R = r * 1.27;
  lathe(
    out,
    'stone',
    p,
    [
      [r, y0],
      [r, ring[0]],
    ],
    n,
    STONE,
  );
  lathe(
    out,
    'cream',
    p,
    [[r, ring[0]], [R, ring[1]], [R, ring[2]], ...(detail ? [[r * 0.8, ring[2]]] : [])],
    n,
    CREAM,
  );
  if (detail > 1) {
    corbels(out, p, r, ring[0] - 0.55, ring[1] - 0.12, 8, 0.4, 0.36, SHADE);
    lathe(
      out,
      'cream',
      p,
      [
        [R + 0.12, ring[2] - 0.3],
        [R + 0.12, ring[2] + 0.06],
        [R - 0.15, ring[2] + 0.06],
      ],
      n,
      PALE,
    );
    // Low blue skirt between the ring and the drum.
    lathe(
      out,
      'blue',
      p,
      [
        [r * 1.02, ring[2] + 0.02],
        [r * 0.82, ring[2] + 0.45],
      ],
      n,
      BLUE,
    );
  }
  lathe(
    out,
    'cream',
    p,
    detail > 1
      ? [
          [r * 0.8, ring[2]],
          [r * 0.8, drum - 0.35],
          [r * 0.95, drum - 0.1],
          [r * 0.95, drum],
        ]
      : [
          [detail ? r * 0.8 : R, ring[2]],
          [r * 0.88, drum],
        ],
    n,
    PALE,
  );
  spike(out, p, r * 0.93, drum, tip, detail > 1 ? 12 : n, BLUE);
}

/** One arch of the shops: glazing with a frame, a raised surround and a keystone line. */
const shop = (s, half) => ({
  s,
  half,
  sill: 0,
  spring: 4.35,
  rise: half * (half < 1.4 ? 1.12 : 0.95),
  n: 10,
  depth: 0.55,
  back: ['glass', GLASS],
  side: ['cream', SHADE],
});
function wingWall(out, a, b, arches, detail, solid = 0) {
  const { F, len } = run(a, b),
    open = arches.map(([s, half]) => ({ ...shop(s, half), n: detail > 1 ? 8 : 4 }));
  if (!detail) {
    panel(out, 'stone', F, 0, len, FOOT, 7.5, 0, STONE);
    panel(out, 'cream', F, 0, len, 7.5, 9, 0, CREAM);
    for (const o of open)
      panel(out, 'glass', F, o.s - o.half, o.s + o.half, 0, o.spring + o.rise * 0.7, 0.08, GLASS);
    return;
  }
  if (detail > 1) wall(out, 'stone', F, 0, len, FOOT, 7.55, 0, STONE, open);
  else panel(out, 'stone', F, 0, len, FOOT, 7.55, 0, STONE);
  // Cornice with the light band, then the parapet.
  if (detail > 1) {
    slab(out, 'cream', F, [-0.12, len + 0.12], [7.5, 7.8], [-0.1, 0.42], PALE, 'bt');
    slab(out, 'cream', F, [-0.1, len + 0.1], [7.8, 8.75], [-0.3, 0.26], CREAM, 'lru');
    merlons(out, F, 0.1, len - 0.1, 8.75, 0.75, -0.24, 0.2, 1.3, PALE);
  } else {
    slab(out, 'cream', F, [-0.1, len + 0.1], [7.5, 8.75], [-0.3, 0.3], CREAM, 'lr');
    merlons(out, F, 0.1, len - 0.1, 8.75, 0.75, -0.24, 0.2, 4.8, PALE);
  }
  for (const o of open) {
    if (detail > 1) {
      archBand(out, 'cream', F, { ...o, foot: 3.7 }, 0.42, -0.05, 0.16, PALE);
      // Glazing bars and door head.
      for (const k of o.half > 1.4 ? [-0.36, 0.36] : [0])
        block(
          out,
          'glass',
          F,
          o.s + k * o.half,
          0.09,
          0,
          o.spring + o.rise * 0.9,
          -0.52,
          -0.42,
          FRAME,
          'bu',
        );
      slab(
        out,
        'glass',
        F,
        [o.s - o.half + 0.02, o.s + o.half - 0.02],
        [3.35, 3.5],
        [-0.52, -0.41],
        FRAME,
        'blr',
      );
    } else {
      const band = (k) =>
          arch(o.half + k, o.spring, o.rise + k, o.n).map(([s, h]) => at(F, o.s + s, h, 0.1)),
        [i, e] = [band(0), band(0.42)];
      for (let j = 0; j + 1 < i.length; j++)
        quad(out, 'cream', i[j], i[j + 1], e[j + 1], e[j], F.n, PALE);
      const g = [
        [o.s - o.half, 0],
        ...arch(o.half, o.spring, o.rise, o.n).map(([s, h]) => [o.s + s, h]),
        [o.s + o.half, 0],
      ].map(([s, h]) => at(F, s, h, 0.05));
      for (let j = 1; j + 1 < g.length; j++) tri(out, 'glass', g[0], g[j], g[j + 1], F.n, GLASS);
    }
  }
  // Pilasters with wide heads between the arches.
  const edges = arches.length
    ? [
        [solid, arches[0][0] - arches[0][1]],
        ...arches.slice(1).map((q, i) => [arches[i][0] + arches[i][1], q[0] - q[1]]),
        [arches.at(-1)[0] + arches.at(-1)[1], len - solid],
      ]
    : [];
  for (const [e0, e1] of edges) {
    const w = Math.min(e1 - e0, 1.5),
      m = e0 < solid + 0.01 ? e1 - w / 2 : e1 > len - solid - 0.01 ? e0 + w / 2 : (e0 + e1) / 2;
    if (w < 0.4) continue;
    slab(
      out,
      'cream',
      F,
      [m - w / 2 + 0.04, m + w / 2 - 0.04],
      [FOOT, 3.72],
      [-0.05, 0.22],
      CREAM,
      'bu',
    );
    if (detail > 1) {
      slab(
        out,
        'cream',
        F,
        [m - w / 2 - 0.04, m + w / 2 + 0.04],
        [3.72, 4.1],
        [-0.05, 0.34],
        PALE,
        'b',
      );
    }
  }
}
function cornerPost(out, [x, z], detail) {
  const n = detail > 1 ? 8 : detail ? 6 : 5;
  lathe(
    out,
    'cream',
    [x, z],
    detail > 1
      ? [
          [0.62, FOOT],
          [0.58, 7.2],
          [0.8, 7.8],
          [0.8, 8.4],
          [0.6, 8.6],
          [0.6, 10.3],
          [0.78, 10.55],
          [0.78, 10.85],
        ]
      : [
          [0.65, FOOT],
          [0.65, 10.85],
        ],
    n,
    CREAM,
  );
  spike(out, [x, z], 0.8, 10.85, 12.9, n, BLUE);
}
function wings(out, detail) {
  for (const w of WINGS) {
    const m = w.side,
      seq = m > 0 ? w.front : [...w.front].reverse();
    // Lake front: a big arch, a small one, a big one.
    const near = [[3.5, 1.8]],
      far = [
        [2.2, 1.0],
        [5.6, 1.85],
      ],
      flip = (list, len) => list.map(([s, h]) => [len - s, h]).reverse();
    const runs = m > 0 ? [[], near, far] : [far, near, []];
    for (let i = 0; i < 3; i++) {
      const len = Math.hypot(seq[i + 1][0] - seq[i][0], seq[i + 1][1] - seq[i][1]);
      wingWall(out, seq[i], seq[i + 1], m > 0 ? runs[i] : flip(runs[i], len), detail);
    }
    // Ends.
    const ends = m > 0 ? [w.front[3], w.rear[0]] : [w.rear[0], w.front[3]],
      span = Math.hypot(ends[1][0] - ends[0][0], ends[1][1] - ends[0][1]);
    wingWall(
      out,
      ends[0],
      ends[1],
      [0.2, 0.5, 0.8].map((t) => [t * span, 1.85]),
      detail,
      0.7,
    );
    // Park side: four equal arches.
    const at4 = [5.6, 10.7, 15.7, 20.6];
    let from = 0;
    const inner = [...w.rear].reverse();
    for (let i = 0; i < 3; i++) {
      const [a, b] = [inner[i], inner[i + 1]],
        len = Math.hypot(b[0] - a[0], b[1] - a[1]),
        off = Math.abs(inner[0][0] - (m > 0 ? 10.3 : -12.4)),
        list = at4
          .map((s) => s + off - from)
          .filter((s) => s - 1.85 > 0.1 && s + 1.85 < len - 0.05)
          .map((s) => [s, 1.85]);
      if (m > 0) wingWall(out, b, a, flip(list, len), detail);
      else wingWall(out, a, b, list, detail);
      from += len;
    }
    flat(out, 'floor', [...w.front, ...w.rear], detail ? ROOF : 9, PAVE);
    cornerPost(out, w.front[3], detail);
    if (detail) cornerPost(out, w.rear[0], detail);
  }
}

const FRONT_ARCHES = [
  [-6.0, 2.3, 2.1],
  [0, 2.35, 2.75],
  [6.0, 2.4, 2.1],
];
const REAR_ARCHES = [
  [-7.35, 2.1, 2.2],
  [-1.05, 2.15, 2.8],
  [5.5, 2.25, 2.3],
];
/** Lattice of diagonal bars over a wall field: `free(s, h)` tells where bars run. */
function lattice(out, F, [s0, s1], [h0, h1], step, d, free, tint) {
  const w = 0.075;
  for (const k of [1, -1])
    for (
      let c = Math.ceil((k > 0 ? s0 - h1 : s0 + h0) / step) * step;
      c < (k > 0 ? s1 - h0 : s1 + h1);
      c += step
    ) {
      let start = null;
      for (let h = h0; h <= h1 + 0.09; h += 0.1) {
        const s = c + k * h,
          ok = h <= h1 && s > s0 && s < s1 && free(s, h);
        if (ok && start === null) start = h;
        if (!ok && start !== null) {
          const e = h - 0.1;
          if (e - start > 0.25) {
            const D = d + (k > 0 ? 0 : 0.035);
            quad(
              out,
              'cream',
              at(F, c + k * start - w * 1.41, start, D),
              at(F, c + k * start + w * 1.41, start, D),
              at(F, c + k * e + w * 1.41, e, D),
              at(F, c + k * e - w * 1.41, e, D),
              F.n,
              tint,
            );
          }
          start = null;
        }
      }
    }
}
/** One gate: a wall with three arches on columns, a lattice field and a stepped top line, `depth` thick. */
function gate(out, F, [s0, s1], arches, spring, cap, top, depth, detail) {
  const n = detail > 1 ? 14 : 6,
    open = arches.map(([s, half, rise]) => ({
      s,
      half,
      sill: FOOT,
      spring: spring + (rise > 2.6 ? 0.1 : 0),
      rise,
      n,
      depth,
      open: true,
      side: ['cream', SHADE],
    })),
    low = Math.min(...top.map((q) => q[1]));
  if (!detail) {
    panel(out, 'cream', F, s0, s1, FOOT, low, 0, SHADE);
    for (const o of open)
      panel(
        out,
        'cream',
        F,
        o.s - o.half,
        o.s + o.half,
        0,
        o.spring + o.rise * 0.75,
        0.08,
        PASSAGE,
      );
  } else {
    wall(out, 'cream', F, s0, s1, FOOT, low, 0, detail > 1 ? SHADE : CREAM, open);
    // Inner face, seen through the arches from the other side.
    const I = { o: at(F, 0, 0, -depth), s: neg(F.s), n: neg(F.n) };
    wall(
      out,
      'cream',
      I,
      -s1,
      -s0,
      FOOT,
      DECK - 0.5,
      0,
      SHADE,
      open.map((o) => ({ ...o, s: -o.s, depth: 0 })),
    );
  }
  // Raised top: front, back and slopes.
  for (let i = 0; i + 1 < top.length; i++) {
    const [a, b] = [top[i], top[i + 1]];
    if (a[1] > low || b[1] > low) {
      quad(
        out,
        'cream',
        at(F, a[0], low, 0),
        at(F, b[0], low, 0),
        at(F, b[0], b[1], 0),
        at(F, a[0], a[1], 0),
        F.n,
        detail > 1 ? SHADE : CREAM,
      );
    }
    quad(
      out,
      'cream',
      at(F, a[0], DECK, -0.6),
      at(F, b[0], DECK, -0.6),
      at(F, b[0], b[1], -0.6),
      at(F, a[0], a[1], -0.6),
      neg(F.n),
      SHADE,
    );
    quad(
      out,
      'cream',
      at(F, a[0], a[1], detail ? 0.2 : 0),
      at(F, b[0], b[1], detail ? 0.2 : 0),
      at(F, b[0], b[1], -0.6),
      at(F, a[0], a[1], -0.6),
      UP,
      PALE,
    );
    if (detail) {
      // Edge molding along the top line.
      const e = 0.38;
      quad(
        out,
        'cream',
        at(F, a[0], a[1] - e, 0.2),
        at(F, b[0], b[1] - e, 0.2),
        at(F, b[0], b[1], 0.2),
        at(F, a[0], a[1], 0.2),
        F.n,
        PALE,
      );
      quad(
        out,
        'cream',
        at(F, a[0], a[1] - e, 0),
        at(F, b[0], b[1] - e, 0),
        at(F, b[0], b[1] - e, 0.2),
        at(F, a[0], a[1] - e, 0.2),
        DOWN,
        SHADE,
      );
    }
  }
  for (const [s, k] of [
    [s0, -1],
    [s1, 1],
  ])
    quad(
      out,
      'cream',
      at(F, s, DECK - 0.1, 0),
      at(F, s, DECK - 0.1, -0.6),
      at(F, s, top[0][1], -0.6),
      at(F, s, top[0][1], 0),
      F.s.map((v) => v * k),
      CREAM,
    );
  if (!detail) return;
  if (detail > 1)
    for (const o of open) archBand(out, 'cream', F, { ...o, foot: cap + 0.55 }, 0.36, 0, 0.2, PALE);
  // Columns: shaft, base and wide head on every pier.
  const e = [s0, ...open.flatMap((o) => [o.s - o.half, o.s + o.half]), s1];
  for (let i = 0; i < e.length; i += 2) {
    const m = (e[i] + e[i + 1]) / 2,
      w = e[i + 1] - e[i];
    slab(
      out,
      'cream',
      F,
      [m - w / 2 + 0.12, m + w / 2 - 0.12],
      [FOOT, cap],
      [0, 0.22],
      CREAM,
      'bu',
    );
    slab(
      out,
      'cream',
      F,
      [m - w / 2 - 0.1, m + w / 2 + 0.1],
      [cap, cap + 0.55],
      [-0.3, 0.42],
      PALE,
      'b',
    );
    slab(
      out,
      'cream',
      F,
      [m - w / 2 - 0.06, m + w / 2 + 0.06],
      [FOOT, 0.55],
      [-0.3, 0.36],
      PALE,
      'bu',
    );
  }
  if (detail < 2) return;
  const line = (s) => {
    const i = Math.max(0, top.findIndex((q) => q[0] >= s) - 1),
      [a, b] = [top[i], top[i + 1] ?? top[i]];
    return mix(a[1], b[1], (s - a[0]) / (b[0] - a[0] || 1));
  };
  lattice(
    out,
    F,
    [s0 + 0.2, s1 - 0.2],
    [cap + 0.7, Math.max(...top.map((q) => q[1]))],
    1.08,
    0.04,
    (s, h) =>
      h < line(s) - 0.5 &&
      open.every(
        (o) =>
          ((s - o.s) / (o.half + 0.45)) ** 2 + (Math.max(0, h - o.spring) / (o.rise + 0.45)) ** 2 >
            1 || h < o.spring - 9,
      ),
    CREAM,
  );
}
/** Gates on both sides, the open hall between them with two rows of columns, and the deck above. */
function middle(out, detail) {
  const front = frame(0, 13.8, 0),
    rear = frame(0, -13.8, 180);
  gate(
    out,
    front,
    [-10, 10],
    FRONT_ARCHES,
    6.75,
    6.1,
    [
      [-10, 10.9],
      [-6.3, 10.9],
      [-3.7, 11.9],
      [0, 10.8],
      [3.7, 11.9],
      [6.3, 10.9],
      [10, 10.9],
    ],
    1.4,
    detail,
  );
  const flip = REAR_ARCHES.map(([x, h, r]) => [-x, h, r]).reverse();
  gate(
    out,
    rear,
    [-9.6, 11.5],
    flip,
    7.1,
    6.5,
    [
      [-9.6, 11.9],
      [-5.2, 11.9],
      [-3.2, 13.1],
      [5.4, 13.1],
      [7.4, 11.9],
      [11.5, 11.9],
    ],
    1.4,
    detail,
  );
  // Outer sides of the gates and of the block above the wing roofs.
  for (const [x, z0, z1, k, y0] of [
    [10, 10, 13.8, 1, FOOT],
    [-10, 10, 13.8, -1, FOOT],
    [9.6, -13.8, -10.6, 1, FOOT],
    [-11.5, -13.8, -10.6, -1, FOOT],
  ])
    quad(
      out,
      detail ? 'stone' : 'stone',
      [x, y0, z0],
      [x, y0, z1],
      [x, DECK, z1],
      [x, DECK, z0],
      [k, 0, 0],
      STONE,
    );
  const L = [
      [-10, 10.1],
      [-11.5, -10.8],
    ],
    R = [
      [10, 10.1],
      [10.4, -10.7],
    ];
  for (const [[a, b], k] of [
    [L, -1],
    [R, 1],
  ])
    quad(
      out,
      'stone',
      [a[0], ROOF - 0.1, a[1]],
      [b[0], ROOF - 0.1, b[1]],
      [b[0], DECK, b[1]],
      [a[0], DECK, a[1]],
      [k, 0, 0],
      STONE,
    );
  quad(
    out,
    'stone',
    [9.6, FOOT, -10.7],
    [10.4, FOOT, -10.7],
    [10.4, DECK, -10.7],
    [9.6, DECK, -10.7],
    [0, 0, -1],
    STONE,
  );
  flat(
    out,
    'floor',
    [
      [-10, 13.2],
      [10, 13.2],
      [10, 10.1],
      [10.4, -10.7],
      [9.6, -10.7],
      [9.6, -13.2],
      [-11.5, -13.2],
      [-11.5, -10.8],
      [-10, 10.1],
    ],
    DECK,
    PAVE,
  );
  if (!detail) return;
  // Hall.
  const y = DECK - 0.5,
    z0 = -12.4,
    z1 = 12.4;
  flat(
    out,
    'cream',
    [
      [-9.85, z1],
      [9.85, z1],
      [9.45, z0],
      [-11.35, z0],
    ],
    y,
    SHADE,
    false,
  );
  quad(
    out,
    'cream',
    [-9.85, FOOT, z1],
    [-11.35, FOOT, z0],
    [-11.35, y, z0],
    [-9.85, y, z1],
    [1, 0, 0],
    SHADE,
  );
  quad(
    out,
    'cream',
    [9.85, FOOT, z1],
    [9.45, FOOT, z0],
    [9.45, y, z0],
    [9.85, y, z1],
    [-1, 0, 0],
    SHADE,
  );
  for (const [xf, xr] of [
    [-3.05, -4.2],
    [2.95, 2.1],
  ])
    for (let i = 0; i < 5; i++) {
      const t = (i + 1) / 6,
        x = mix(xf, xr, t),
        z = mix(z1, z0, t);
      if (detail > 1)
        lathe(
          out,
          'cream',
          [x, z],
          [
            [0.74, FOOT],
            [0.74, 0.5],
            [0.52, 0.6],
            [0.5, 6.5],
            [0.78, 7.1],
          ],
          8,
          CREAM,
        );
      else
        lathe(
          out,
          'cream',
          [x, z],
          [
            [0.55, FOOT],
            [0.55, y],
          ],
          4,
          CREAM,
        );
      if (detail < 2) continue;
      const F = frame(x, z, 90);
      slab(out, 'cream', F, [-0.45, 0.45], [7.1, y], [-0.45, 0.45], SHADE, 'tu');
    }
}

/** Box walls in plan axes with cream corner strips. */
function keepBox(out, [x0, x1], [z0, z1], [y0, y1], detail, strips = true) {
  prism(
    out,
    'stone',
    [
      [x0, z1],
      [x1, z1],
      [x1, z0],
      [x0, z0],
    ],
    y0,
    y1,
    STONE2,
    { top: false },
  );
  if (!strips || !detail) return;
  for (const [x, z, a, b] of [
    [x0, z1, 1, -1],
    [x1, z1, -1, -1],
    [x1, z0, -1, 1],
    [x0, z0, 1, 1],
  ]) {
    const w = 0.85,
      p = 0.1,
      X = [Math.min(x - a * p, x + a * w), Math.max(x - a * p, x + a * w)],
      Z = [Math.min(z - b * p, z + b * w), Math.max(z - b * p, z + b * w)];
    prism(
      out,
      'cream',
      [
        [X[0], Z[1]],
        [X[1], Z[1]],
        [X[1], Z[0]],
        [X[0], Z[0]],
      ],
      y0,
      y1,
      CREAM,
      { top: false },
    );
  }
}
/** Overhanging cornice band with a row of small corbels. */
function cornice(out, [x0, x1], [z0, z1], [y0, y1], over, detail) {
  const ring = [
    [x0 - over, z1 + over],
    [x1 + over, z1 + over],
    [x1 + over, z0 - over],
    [x0 - over, z0 - over],
  ];
  prism(out, 'cream', ring, y0, y1, CREAM);
  if (!detail) return;
  flat(out, 'cream', ring, y0, SHADE, false);
  if (detail < 2) return;
  for (const [F, len] of [
    [frame(x0, z1, 0), x1 - x0],
    [frame(x1, z1, 90), z1 - z0],
    [frame(x1, z0, 180), x1 - x0],
    [frame(x0, z0, 270), z1 - z0],
  ]) {
    const n = Math.round((len - 1.8) / 0.85);
    for (let i = 0; i <= n; i++)
      block(out, 'cream', F, 0.9 + ((len - 1.8) * i) / n, 0.28, y0 - 0.95, y0, 0, 0.3, PALE, 'bt');
    slab(out, 'cream', F, [0.8, len - 0.8], [y0 - 0.35, y0], [0, 0.18], PALE, 'btlr');
  }
}
/** Four-sided roof with a flared foot and a flat top. */
function mansard(out, [x0, x1], [z0, z1], y, tint) {
  // y: [height, inset share] pairs from foot to top; insets are meters.
  const ring = (d) => [
    [x0 + d, z1 - d],
    [x1 - d, z1 - d],
    [x1 - d, z0 + d],
    [x0 + d, z0 + d],
  ];
  for (let j = 0; j + 1 < y.length; j++) {
    const [a, b] = [ring(y[j][1]), ring(y[j + 1][1])];
    for (let i = 0; i < 4; i++) {
      const k = (i + 1) % 4,
        n = [
          [0, 0.4, 1],
          [1, 0.4, 0],
          [0, 0.4, -1],
          [-1, 0.4, 0],
        ][i];
      quad(
        out,
        'blue',
        [a[i][0], y[j][0], a[i][1]],
        [a[k][0], y[j][0], a[k][1]],
        [b[k][0], y[j + 1][0], b[k][1]],
        [b[i][0], y[j + 1][0], b[i][1]],
        n,
        tint,
      );
    }
  }
  flat(out, 'blue', ring(y.at(-1)[1]), y.at(-1)[0], tint);
}
/** Dormer with a stepped gable and three small points. */
function dormer(out, F, w, y0, y1, y2, d0, d1, detail) {
  slab(out, 'cream', F, [-w / 2, w / 2], [y0, y1], [d0, d1], CREAM, 'bu');
  if (!detail)
    return tri(
      out,
      'cream',
      at(F, -w / 2, y1, d1),
      at(F, w / 2, y1, d1),
      at(F, 0, y2, d1),
      F.n,
      PALE,
    );
  const g = [
    [-w / 2, y1 - 0.35],
    [-w / 2, y1 + 0.45],
    [-w * 0.3, y1 + 0.15],
    [0, y2],
    [w * 0.3, y1 + 0.15],
    [w / 2, y1 + 0.45],
    [w / 2, y1 - 0.35],
  ];
  for (const t of clip(g.map(([s, h]) => [s, h])))
    for (const [d, k] of [
      [d1 + 0.1, 1],
      [d1 - 0.25, -1],
    ])
      tri(
        out,
        'cream',
        ...t.map(([s, h]) => at(F, s, h, d)),
        F.n.map((v) => v * k),
        PALE,
      );
  g.forEach((a, i) => {
    const b = g[(i + 1) % g.length],
      m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - y1];
    quad(
      out,
      'cream',
      at(F, a[0], a[1], d1 - 0.25),
      at(F, b[0], b[1], d1 - 0.25),
      at(F, b[0], b[1], d1 + 0.1),
      at(F, a[0], a[1], d1 + 0.1),
      i === 6 ? DOWN : F.s.map((v, j) => v * m[0] + (j === 1 ? 1 : 0) * Math.max(0.2, m[1])),
      PALE,
    );
  });
  panel(
    out,
    'glass',
    F,
    -w * 0.26,
    w * 0.26,
    y0 + 0.35,
    y1 - 0.5,
    d1 + (detail > 1 ? 0.05 : 0.14),
    LANCET,
  );
  if (detail < 2) return;
  for (const k of [-1, 1])
    slab(
      out,
      'cream',
      F,
      [k * w * 0.33 - 0.12, k * w * 0.33 + 0.12],
      [y0 + 0.2, y1 - 0.4],
      [d1, d1 + 0.14],
      PALE,
      'bu',
    );
  slab(out, 'cream', F, [-0.05, 0.05], [y0 + 0.35, y1 - 0.5], [d1, d1 + 0.12], PALE, 'bu');
  slab(out, 'cream', F, [-w * 0.42, w * 0.42], [y0 + 0.05, y0 + 0.3], [d1, d1 + 0.3], PALE, 'b');
  for (const s of [0])
    lathe(
      out,
      'cream',
      [at(F, s, 0, d1 - 0.08)[0], at(F, s, 0, d1 - 0.08)[2]],
      [
        [0.1, y2 - 0.1],
        [0.22, y2 + 0.15],
        [0.02, y2 + 0.5],
      ],
      5,
      PALE,
    );
}
/** Slim stepped pinnacle. */
function pinnacle(out, [x, z], w, y0, y1, detail) {
  const h = y1 - y0,
    n = 4;
  lathe(
    out,
    'cream',
    [x, z],
    detail > 1
      ? [
          [w, y0],
          [w, y0 + h * 0.3],
          [w * 1.35, y0 + h * 0.31],
          [w * 1.35, y0 + h * 0.35],
          [w * 0.8, y0 + h * 0.38],
          [w * 0.8, y0 + h * 0.56],
          [w * 1.25, y0 + h * 0.58],
          [w * 1.25, y0 + h * 0.62],
          [w * 0.5, y0 + h * 0.65],
          [0.03, y1],
        ]
      : [
          [w, y0],
          [w * 0.8, y0 + h * 0.6],
          [0.03, y1],
        ],
    n,
    PALE,
  );
}
/** The tall block with the mansard roof, the lower block beside the tower and the gabled bays. */
function keep(out, detail) {
  const X = [-7.0, 2.4],
    Z = [-7, 4];
  keepBox(out, X, Z, [DECK, 23.3], detail);
  cornice(out, X, Z, [23.3, 24.4], 0.4, detail);
  mansard(
    out,
    [-6.7, 2.1],
    [-6.7, 3.7],
    detail
      ? [
          [24.4, 0],
          [25.2, 0.55],
          [26.8, 1.0],
          [29.8, 1.3],
        ]
      : [
          [24.4, 0],
          [25.6, 0.7],
          [29.8, 1.3],
        ],
    BLUE,
  );
  dormer(out, frame(-2.0, 2.0, 0), 2.7, 24.6, 28.0, 30.9, -1.6, 1.15, detail);
  dormer(out, frame(-2.5, -5.0, 180), 2.7, 24.6, 28.0, 30.7, -1.6, 1.15, detail);

  // Lower block on the right, behind the tower.
  keepBox(out, [2.4, 8.4], [-4.6, 2.9], [DECK, 20.8], detail);
  cornice(out, [2.4, 8.4], [-4.6, 2.9], [20.8, 21.9], 0.3, detail);
  for (const F of [frame(6.75, 2.9, 0), frame(5.6, -4.6, 180)]) {
    if (!detail) continue;
    slab(out, 'cream', F, [-0.75, 0.75], [13.0, 15.5], [-0.05, 0.35], CREAM, 'b');
    panel(out, 'glass', F, -0.45, 0.45, 13.4, 15.1, 0.39, LANCET);
    const g = [
      [-0.95, 15.5],
      [0.95, 15.5],
      [0, 16.3],
    ];
    tri(out, 'cream', ...g.map(([s, h]) => at(F, s, h, 0.45)), F.n, PALE);
    for (const k of [-1, 1])
      quad(
        out,
        'cream',
        at(F, k * 0.95, 15.5, 0),
        at(F, 0, 16.3, 0),
        at(F, 0, 16.3, 0.45),
        at(F, k * 0.95, 15.5, 0.45),
        [F.s[0] * k * 0.6, 1, F.s[2] * k * 0.6],
        PALE,
      );
    quad(
      out,
      'cream',
      at(F, -0.95, 15.5, 0),
      at(F, 0.95, 15.5, 0),
      at(F, 0.95, 15.5, 0.45),
      at(F, -0.95, 15.5, 0.45),
      DOWN,
      SHADE,
    );
  }

  // Bay toward the lake: two lancets, a medallion, a steep stone gable before a blue roof.
  const c = -0.5,
    F = frame(c, 10, 0),
    w = 3.9,
    lancets = [-1.3, 1.3].map((s) => ({
      s,
      half: 0.95,
      sill: 12.9,
      spring: 15.2,
      rise: 2.25,
      n: detail > 1 ? 8 : 4,
      pointed: true,
      depth: 0.3,
      back: ['glass', LANCET],
      side: ['cream', SHADE],
    }));
  if (detail) wall(out, 'cream', F, -w, w, DECK, 18.1, 0, CREAM, lancets);
  else panel(out, 'cream', F, -w, w, DECK, 18.1, 0, CREAM);
  for (const k of [-1, 1])
    quad(
      out,
      'cream',
      at(F, k * w, DECK, 0),
      at(F, k * w, DECK, -6.2),
      at(F, k * w, 18.1, -6.2),
      at(F, k * w, 18.1, 0),
      [k, 0, 0],
      CREAM,
    );
  flat(
    out,
    'cream',
    [
      [c - w, 10],
      [c + w, 10],
      [c + w, 3.8],
      [c - w, 3.8],
    ],
    18.1,
    SHADE,
  );
  if (detail) {
    for (const o of lancets) archBand(out, 'cream', F, o, 0.24, 0, 0.16, PALE);
    if (detail > 1)
      for (const o of lancets) {
        block(out, 'cream', F, o.s, 0.08, 12.9, 17.2, -0.27, -0.17, PALE, 'bu');
        slab(out, 'cream', F, [o.s - 0.93, o.s + 0.93], [15.0, 15.1], [-0.27, -0.19], PALE, 'blr');
      }
    // Shoulders with small pointed heads left and right of the gable.
    for (const k of [-1, 1])
      slab(
        out,
        'cream',
        F,
        k > 0 ? [2.1, w + 0.1] : [-w - 0.1, -2.1],
        [17.7, 18.7],
        [-0.3, 0.18],
        PALE,
        'b',
      );
  }
  // Gable.
  const G = [
    [-2.0, 17.6],
    [2.0, 17.6],
    [0, 23.3],
  ];
  tri(out, 'cream', ...G.map(([s, h]) => at(F, s, h, 0.32)), F.n, SHADE);
  for (const k of [-1, 1]) {
    quad(
      out,
      'cream',
      at(F, k * 2.0, 17.6, 0.32),
      at(F, 0, 23.3, 0.32),
      at(F, 0, 23.3, -0.3),
      at(F, k * 2.0, 17.6, -0.3),
      [k, 0.4, 0],
      CREAM,
    );
    if (detail) {
      quad(
        out,
        'cream',
        at(F, k * 2.3, 17.6, 0.44),
        at(F, 0, 24.0, 0.44),
        at(F, 0, 23.0, 0.44),
        at(F, k * 1.93, 17.6, 0.44),
        F.n,
        PALE,
      );
      quad(
        out,
        'cream',
        at(F, k * 2.3, 17.6, 0.44),
        at(F, 0, 24.0, 0.44),
        at(F, 0, 24.0, 0.1),
        at(F, k * 2.3, 17.6, 0.1),
        [k, 0.4, 0],
        PALE,
      );
      quad(
        out,
        'cream',
        at(F, k * 1.93, 17.6, 0.44),
        at(F, 0, 23.0, 0.44),
        at(F, 0, 23.0, 0.3),
        at(F, k * 1.93, 17.6, 0.3),
        [-k, -0.4, 0],
        SHADE,
      );
    }
  }
  if (detail) {
    quad(
      out,
      'cream',
      at(F, -2.3, 17.6, 0),
      at(F, 2.3, 17.6, 0),
      at(F, 2.3, 17.6, 0.32),
      at(F, -2.3, 17.6, 0.32),
      DOWN,
      SHADE,
    );
    const n = detail > 1 ? 16 : 6,
      p = (r, i, d) =>
        at(F, r * Math.sin((2 * Math.PI * i) / n), 18.45 + r * Math.cos((2 * Math.PI * i) / n), d);
    for (let i = 0; i < n; i++) {
      quad(
        out,
        'cream',
        p(0.72, i, 0.5),
        p(0.72, i + 1, 0.5),
        p(0.98, i + 1, 0.5),
        p(0.98, i, 0.5),
        F.n,
        PALE,
      );
      const a = ((i + 0.5) * 2 * Math.PI) / n;
      quad(
        out,
        'cream',
        p(0.98, i, 0.3),
        p(0.98, i + 1, 0.3),
        p(0.98, i + 1, 0.5),
        p(0.98, i, 0.5),
        [Math.sin(a), Math.cos(a), 0],
        PALE,
      );
      tri(out, 'cream', p(0, 0, 0.38), p(0.74, i, 0.38), p(0.74, i + 1, 0.38), F.n, CREAM);
    }
    // Scales above the medallion.
    if (detail > 1)
      for (const [h, m] of [
        [19.9, 3],
        [20.55, 2],
        [21.2, 2],
        [21.85, 1],
      ])
        for (let i = 0; i < m; i++) {
          const s = (i - (m - 1) / 2) * 0.62,
            q = (a, r) => at(F, s + r * Math.cos(a * DEG), h + r * Math.sin(a * DEG), 0.37);
          for (let a = 180; a < 360; a += 45)
            quad(out, 'cream', q(a, 0.24), q(a + 45, 0.24), q(a + 45, 0.31), q(a, 0.31), F.n, PALE);
        }
  }
  // Blue roof of the bay: steep, flared, flat ridge.
  const P = detail
      ? [
          [2.75, 18.1],
          [2.05, 19.4],
          [1.45, 21.4],
          [0.95, 24.2],
        ]
      : [
          [2.7, 18.1],
          [0.95, 24.2],
        ],
    zf = 9.7,
    zb = 3.9;
  for (let i = 0; i + 1 < P.length; i++) {
    const [a, b] = [P[i], P[i + 1]];
    for (const k of [-1, 1])
      quad(
        out,
        'blue',
        [c + k * a[0], a[1], zf],
        [c + k * a[0], a[1], zb],
        [c + k * b[0], b[1], zb],
        [c + k * b[0], b[1], zf],
        [k, 0.4, 0],
        BLUE,
      );
    quad(
      out,
      'blue',
      [c - a[0], a[1], zf],
      [c + a[0], a[1], zf],
      [c + b[0], b[1], zf],
      [c - b[0], b[1], zf],
      [0, 0, 1],
      BLUE,
    );
  }
  quad(
    out,
    'blue',
    [c - 0.95, 24.2, zf],
    [c + 0.95, 24.2, zf],
    [c + 0.95, 24.2, zb],
    [c - 0.95, 24.2, zb],
    UP,
    BLUE,
  );
  if (detail)
    for (const [x, z, h] of [
      [-4.4, 10.1, 21.4],
      [3.4, 10.1, 21.4],
      [-4.4, 7.6, 20.6],
      [3.4, 7.6, 20.6],
    ])
      pinnacle(out, [x, z], 0.42, DECK, h, detail);

  // Balcony on brackets over the middle arch.
  if (detail) {
    const n = detail > 1 ? 10 : 6,
      rim = (r, y) =>
        Array.from({ length: n + 1 }, (_, i) => {
          const a = -90 + (180 * i) / n;
          return [
            c + 3.3 * r * Math.sin(a * DEG),
            y,
            10 + 4.4 * r * Math.max(0, Math.cos(a * DEG)) ** 0.7,
          ];
        });
    const [a, b, t] = [rim(0.94, 11.95), rim(1, 12.15), rim(1, 12.6)];
    for (let i = 0; i < n; i++) {
      const m = [(a[i][0] + a[i + 1][0]) / 2 - c, 0, (a[i][2] + a[i + 1][2]) / 2 - 9];
      quad(out, 'cream', a[i], a[i + 1], b[i + 1], b[i], [m[0], -1, m[2]], CREAM);
      quad(out, 'cream', b[i], b[i + 1], t[i + 1], t[i], m, PALE);
      tri(out, 'floor', [c, 12.6, 10], t[i], t[i + 1], UP, PAVE);
      tri(out, 'cream', [c, 11.95, 10], a[i], a[i + 1], DOWN, SHADE);
      // Rail and balusters.
      const inn = (p) => [c + (p[0] - c) * 0.94, p[1], 10 + (p[2] - 10) * 0.94],
        up = (p, y) => [p[0], y, p[2]];
      const [o0, o1, i0, i1] = [t[i], t[i + 1], inn(t[i]), inn(t[i + 1])];
      quad(out, 'cream', up(o0, 13.35), up(o1, 13.35), up(o1, 13.55), up(o0, 13.55), m, PALE);
      quad(out, 'cream', up(i0, 13.35), up(i1, 13.35), up(i1, 13.55), up(i0, 13.55), neg(m), PALE);
      quad(out, 'cream', up(o0, 13.55), up(o1, 13.55), up(i1, 13.55), up(i0, 13.55), UP, PALE);
      quad(out, 'cream', up(o0, 13.35), up(o1, 13.35), up(i1, 13.35), up(i0, 13.35), DOWN, SHADE);
      if (detail > 1 && i)
        lathe(
          out,
          'cream',
          [mix(o0[0], i0[0], 0.5), mix(o0[2], i0[2], 0.5)],
          [
            [0.09, 12.6],
            [0.2, 12.85],
            [0.09, 13.15],
            [0.12, 13.35],
          ],
          6,
          PALE,
        );
    }
    if (detail > 1)
      for (const s of [-1.9, -0.95, 0, 0.95, 1.9])
        slab(
          out,
          'cream',
          frame(c + s, 13.8, 0),
          [-0.22, 0.22],
          [11.1, 11.95],
          [-0.1, 0.1 + 0.35 * (1 - Math.abs(s) / 4)],
          PALE,
          'bt',
        );
  }

  // Bay toward the park: stone box with an oval, a cornice and a low blue roof.
  keepBox(out, [-5.3, -0.1], [-11, -6.9], [DECK, 17], detail);
  cornice(out, [-5.3, -0.1], [-11, -6.9], [17, 18.6], 0.55, detail);
  mansard(
    out,
    [-5.2, -0.2],
    [-10.9, -6.6],
    detail
      ? [
          [18.6, 0],
          [19.4, 0.55],
          [21.5, 1.35],
        ]
      : [
          [18.6, 0],
          [21.5, 1.35],
        ],
    BLUE,
  );
  if (detail) {
    const O = frame(-2.7, -11, 180),
      n = detail > 1 ? 14 : 6,
      p = (r, i, d) =>
        at(
          O,
          0.75 * r * Math.sin((2 * Math.PI * i) / n),
          14.8 + 1.25 * r * Math.cos((2 * Math.PI * i) / n),
          d,
        );
    for (let i = 0; i < n; i++) {
      const a = ((i + 0.5) * 2 * Math.PI) / n;
      quad(
        out,
        'cream',
        p(0.76, i, 0.18),
        p(0.76, i + 1, 0.18),
        p(1, i + 1, 0.18),
        p(1, i, 0.18),
        O.n,
        PALE,
      );
      quad(
        out,
        'cream',
        p(1, i, 0),
        p(1, i + 1, 0),
        p(1, i + 1, 0.18),
        p(1, i, 0.18),
        [O.s[0] * Math.sin(a), Math.cos(a), 0],
        PALE,
      );
      tri(out, 'cream', p(0, 0, 0.08), p(0.78, i, 0.08), p(0.78, i + 1, 0.08), O.n, SHADE);
    }
  }
}

const HUB = [3.1, 4.8];
/** Eight-sided main tower: shaft, corbelled ring, belvedere with gables, flared crown and studded spire. */
function mainTower(out, detail) {
  const n = detail ? 8 : 6,
    k = 1 / Math.cos(Math.PI / n),
    L = (slot, pts, tint) =>
      lathe(
        out,
        slot,
        HUB,
        pts.map(([r, y]) => [r * k, y]),
        n,
        tint,
      );
  L(
    'cream',
    [
      [2.6, DECK],
      [2.6, 26.8],
    ],
    CREAM,
  );
  L(
    'cream',
    detail > 1
      ? [
          [2.6, 26.8],
          [2.8, 27.0],
          [2.8, 27.4],
          [3.0, 28.1],
          [3.0, 28.5],
          [3.12, 28.7],
          [3.12, 29.2],
          [2.0, 29.2],
        ]
      : [
          [2.6, 26.8],
          [3.05, 28.1],
          [3.05, 29.2],
          [2.1, 29.25],
        ],
    PALE,
  );
  L(
    'cream',
    [
      [2.1, 29.2],
      [2.1, 34.2],
    ],
    CREAM,
  );
  L(
    'cream',
    detail
      ? [
          [2.1, 34.2],
          [2.3, 35.0],
          [3.05, 36.3],
          [3.35, 36.6],
          [3.35, 37.0],
          [3.5, 37.1],
          [3.5, 37.6],
          [2.6, 37.9],
        ]
      : [
          [2.1, 34.2],
          [3.4, 36.6],
          [3.4, 37.6],
          [2.6, 37.9],
        ],
    PALE,
  );
  const spire = [
    [2.75, 37.85],
    [2.15, 39.2],
    [1.62, 41.8],
    [1.02, 45.2],
    [0.5, 48.6],
    [0.24, 50.4],
  ];
  L(
    'blue',
    detail
      ? [...spire, [0.34, 50.55], [0.05, 51.3]]
      : [
          [2.7, 37.85],
          [2.0, 39.6],
          [0.05, 51.3],
        ],
    BLUE,
  );
  if (detail < 2) hangingTurret(out, detail);
  if (!detail) return;
  for (let i = 0; i < 8; i++) {
    const deg = i * 45,
      F = frame(HUB[0], HUB[1], deg),
      E = frame(HUB[0], HUB[1], deg + 22.5);
    // Belvedere window with a gable over it.
    const o = { s: 0, half: 0.42, sill: 29.7, spring: 31.4, rise: 0.6, n: detail > 1 ? 6 : 4 };
    const line = [[-0.42, 29.7], ...arch(0.42, 31.4, 0.6, o.n), [0.42, 29.7]];
    for (const t of clip(line))
      tri(out, 'glass', ...t.map(([s, h]) => at(F, s, h, 2.16)), F.n, LANCET);
    const g = [
      [-0.8, 32.3],
      [0.8, 32.3],
      [0, 34.8],
    ];
    tri(out, 'cream', ...g.map(([s, h]) => at(F, s, h, 2.38)), F.n, PALE);
    for (const m of [-1, 1])
      quad(
        out,
        'blue',
        at(F, m * 0.8, 32.3, 2.38),
        at(F, 0, 34.8, 2.38),
        at(F, 0, 34.8, 2.0),
        at(F, m * 0.8, 32.3, 2.0),
        [F.s[0] * m, 0.4, F.s[2] * m],
        BLUE,
      );
    quad(
      out,
      'cream',
      at(F, -0.8, 32.3, 2.05),
      at(F, 0.8, 32.3, 2.05),
      at(F, 0.8, 32.3, 2.38),
      at(F, -0.8, 32.3, 2.38),
      DOWN,
      SHADE,
    );
    if (detail < 2) continue;
    archBand(out, 'cream', F, { ...o, foot: 29.7 }, 0.14, 2.09, 2.24, PALE);
    // Corner strips on the belvedere, the shaft and brackets under the crown.
    slab(out, 'cream', E, [-0.16, 0.16], [29.2, 33.6], [2.0, 2.42], PALE, 'bu');
    slab(out, 'cream', E, [-0.32, 0.32], [DECK, 26.8], [2.5, 2.94], PALE, 'btu');
    for (const s of [-0.62, 0, 0.62])
      slab(out, 'cream', F, [s - 0.1, s + 0.1], [35.0, 36.6], [2.1, 3.1], CREAM, 'bt');
    // A double curl hangs under the ring on every face of the shaft.
    slab(out, 'cream', F, [-0.75, -0.6], [22.2, 26.8], [2.55, 2.68], SHADE, 'bt');
    slab(out, 'cream', F, [0.6, 0.75], [22.2, 26.8], [2.55, 2.68], SHADE, 'bt');
    // Studs on the ribs of the spire.
    const u = Math.sin((deg + 22.5) * DEG),
      v = Math.cos((deg + 22.5) * DEG);
    for (let j = 0; j < 7; j++) {
      const y = 38.9 + j * 1.75,
        q = spire.findIndex((p) => p[1] >= y),
        [a, b] = [spire[Math.max(0, q - 1)], spire[Math.max(1, q)]],
        r = k * mix(a[0], b[0], (y - a[1]) / (b[1] - a[1])) + 0.1;
      stud(out, 'blue', [HUB[0] + r * u, y, HUB[1] + r * v], 0.2, BLUE);
    }
  }
  if (detail < 2) return;
  corbels(out, HUB, 2.72, 27.35, 28.15, 24, 0.28, 0.3, CREAM);
  hangingTurret(out, detail);
}
function stud(out, slot, [x, y, z], r, tint) {
  const e = [
    [r, 0, 0],
    [0, 0, r],
    [-r, 0, 0],
    [0, 0, -r],
  ];
  for (let i = 0; i < 4; i++)
    for (const k of [-1, 1]) {
      const [a, b] = [e[i], e[(i + 1) % 4]];
      tri(
        out,
        slot,
        [x + a[0], y, z + a[2]],
        [x + b[0], y, z + b[2]],
        [x, y + k * r, z],
        [a[0] + b[0], k * r, a[2] + b[2]],
        tint,
      );
    }
}
/** The small turret that hangs beside the crown on the right-hand side. */
function hangingTurret(out, detail) {
  const p = [7.55, 3.6],
    n = detail > 1 ? 8 : 5;
  lathe(
    out,
    'cream',
    p,
    detail < 2
      ? [
          [0.1, 32.8],
          [0.5, 34.2],
          [0.95, 35.6],
          [0.95, 39.8],
        ]
      : [
          [0.03, 32.7],
          [0.42, 32.8],
          [0.46, 34.2],
          [0.72, 34.4],
          [0.72, 35.3],
          [0.95, 35.6],
          [0.95, 36.2],
          [0.88, 36.25],
          [0.88, 39.1],
          [1.0, 39.3],
          [1.0, 39.8],
        ],
    n,
    CREAM,
  );
  spike(out, p, 0.95, 39.8, 43.4, n, BLUE);
  const F = frame(HUB[0], HUB[1], 90 + 15);
  slab(out, 'cream', F, [-0.45, 0.45], [36.4, 38.2], [2.6, 4.2], PALE, 'b');
}

const LEVELS = {
  flank: { r: 1.65, y0: FOOT, ring: [14.9, 15.9, 17.1], drum: 19.2, tip: 22.3 },
  rear: { r: 1.5, y0: DECK - 0.1, ring: [15.0, 15.8, 16.9], drum: 19.2, tip: 22.8 },
  outer: { r: 1.65, y0: ROOF - 0.2, ring: [12.9, 13.8, 14.9], drum: 16.8, tip: 19.8 },
};
/** Square stepped tower with two crenellated rings. */
function squareTower(out, [x, z], detail) {
  const box = (h, y0, y1, slot, tint, top = false) =>
    prism(
      out,
      slot,
      [
        [x - h, z + h],
        [x + h, z + h],
        [x + h, z - h],
        [x - h, z - h],
      ],
      y0,
      y1,
      tint,
      { top },
    );
  box(1.95, ROOF - 0.2, 18.2, 'stone', STONE);
  if (detail)
    for (const [a, b] of [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ])
      prism(
        out,
        'cream',
        [
          [x + a * 1.65 - 0.36, z + b * 1.65 + 0.36],
          [x + a * 1.65 + 0.36, z + b * 1.65 + 0.36],
          [x + a * 1.65 + 0.36, z + b * 1.65 - 0.36],
          [x + a * 1.65 - 0.36, z + b * 1.65 - 0.36],
        ],
        13.4,
        18.2,
        CREAM,
        { top: false },
      );
  const ring = (h, y0, y1, H, y2, n) => {
    lathe(
      out,
      'cream',
      [x, z],
      [
        [h * Math.SQRT2, y0],
        [H * Math.SQRT2, y1],
        [H * Math.SQRT2, y2],
        ...(detail ? [[(h - 0.4) * Math.SQRT2, y2]] : []),
      ],
      4,
      CREAM,
      { turn: 0.5 },
    );
    if (!detail || (detail < 2 && y2 > 21)) return;
    for (let i = 0; i < 4; i++) {
      const F = frame(
        x + H * Math.sin((i * Math.PI) / 2),
        z + H * Math.cos((i * Math.PI) / 2),
        i * 90,
      );
      merlons(out, F, -H, H, y2, 0.65, -0.35, 0.02, (2 * H) / n, PALE);
      if (detail > 1)
        for (let j = 0; j < 4; j++)
          block(
            out,
            'cream',
            F,
            (j - 1.5) * h * 0.55,
            0.3,
            y0 - 0.7,
            y1 - 0.1,
            h - H - 0.05,
            -0.02,
            SHADE,
            'bt',
          );
    }
  };
  ring(1.95, 18.0, 18.7, 2.3, 19.9, detail > 1 ? 4 : 2);
  box(1.6, 19.9, 22.0, 'cream', PALE);
  if (detail) ring(1.6, 21.6, 22.2, 1.95, 22.9, 4);
  box(1.35, detail ? 22.9 : 22, 24.45, 'cream', PALE);
  if (detail)
    lathe(
      out,
      'cream',
      [x, z],
      [
        [1.35 * Math.SQRT2, 24.0],
        [1.6 * Math.SQRT2, 24.25],
        [1.6 * Math.SQRT2, 24.45],
      ],
      4,
      CREAM,
    );
  spike(out, [x, z], 1.55 * Math.SQRT2, 24.45, 29.8, 4, BLUE);
  if (detail)
    for (let i = 0; i < 4; i++) {
      const F = frame(
        x + 1.95 * Math.sin((i * Math.PI) / 2),
        z + 1.95 * Math.cos((i * Math.PI) / 2),
        i * 90,
      );
      slab(out, 'cream', F, [-0.6, 0.6], [14.4, 17.0], [-0.05, 0.12], PALE, 'b');
      panel(out, 'glass', F, -0.35, 0.35, 14.8, 16.6, 0.16, LANCET);
    }
}
/** Broad eight-sided tower behind right. */
function broadTower(out, [x, z], detail) {
  const n = detail ? 8 : 6,
    k = 1 / Math.cos(Math.PI / n);
  const L = (slot, pts, tint) =>
    lathe(
      out,
      slot,
      [x, z],
      pts.map(([r, y]) => [r * k, y]),
      n,
      tint,
    );
  L(
    'stone',
    [
      [2.6, ROOF - 0.2],
      [2.6, 17.0],
    ],
    STONE,
  );
  L(
    'cream',
    [
      [2.6, 17.0],
      [2.95, 17.6],
      [2.95, 18.7],
      [detail ? 2.6 : 2.35, 18.7],
    ],
    CREAM,
  );
  if (detail)
    L(
      'stone',
      [
        [2.6, 18.7],
        [2.6, 19.5],
      ],
      STONE,
    );
  L(
    'cream',
    detail > 1
      ? [
          [2.35, 19.4],
          [2.35, 21.0],
          [2.6, 21.2],
          [2.6, 21.5],
          [2.2, 21.5],
        ]
      : [
          [2.35, detail ? 19.4 : 18.7],
          [2.5, 21.5],
        ],
    PALE,
  );
  spike(out, [x, z], 2.45 * k, 21.5, 27.2, n, BLUE);
  if (detail > 1) crown(out, [x, z], 2.95, 18.7, 0.6, 16, 0.7, PALE);
  if (detail > 1) corbels(out, [x, z], 2.62, 16.4, 17.4, 20, 0.3, 0.34, SHADE);
}
/** Low cube with a blue hipped roof and a window. */
function lodge(out, [x, z], h, y0, y1, y2, detail) {
  prism(
    out,
    'cream',
    [
      [x - h, z + h],
      [x + h, z + h],
      [x + h, z - h],
      [x - h, z - h],
    ],
    y0,
    y1,
    CREAM,
    { top: false },
  );
  spike(out, [x, z], (h + 0.2) * Math.SQRT2, y1, y2, 4, BLUE);
  flat(
    out,
    'cream',
    [
      [x - h - 0.2, z + h + 0.2],
      [x + h + 0.2, z + h + 0.2],
      [x + h + 0.2, z - h - 0.2],
      [x - h - 0.2, z - h - 0.2],
    ],
    y1,
    SHADE,
    false,
  );
  if (detail) panel(out, 'glass', frame(x, z + h, 0), -0.3, 0.3, y1 - 1.5, y1 - 0.45, 0.05, LANCET);
}
function towers(out, detail) {
  for (const x of [-14.4, 14.0]) roundTower(out, [x, 9.4], LEVELS.flank, detail);
  for (const x of [-9.9, 8.8]) roundTower(out, [x, -9.4], LEVELS.rear, detail);
  for (const p of [
    [-20.1, 2.4],
    [20.7, 1.2],
  ])
    roundTower(out, p, LEVELS.outer, detail);
  squareTower(out, [-13.4, -2], detail);
  broadTower(out, [13.6, -5], detail);
  // Turret on the lower block.
  const p = [5.6, -1.6],
    n = detail > 1 ? 10 : 5;
  lathe(
    out,
    'cream',
    p,
    detail < 2
      ? [
          [0.85, 21.8],
          [1.0, 26.1],
          [0.9, 29.4],
        ]
      : [
          [0.85, 21.8],
          [0.85, 25.0],
          [1.15, 25.4],
          [1.15, 26.1],
          [0.8, 26.1],
          [0.8, 29.0],
          [0.95, 29.2],
          [0.95, 29.4],
        ],
    n,
    CREAM,
  );
  spike(out, p, 0.95, 29.4, 33.1, n, BLUE);
  if (!detail) return;
  lodge(out, [-14.4, 1.1], 0.95, ROOF - 0.1, 12.8, 14.9, detail);
  lodge(out, [-11.8, 1.1], 0.95, ROOF - 0.1, 12.8, 14.9, detail);
  lodge(out, [12.0, -0.9], 0.95, ROOF - 0.1, 12.8, 14.9, detail);
  // Low blue roofs between the front gate and the round towers.
  for (const k of [-1, 1]) {
    const [x0, x1] = k > 0 ? [10.05, 12.6] : [-12.9, -10.05];
    quad(
      out,
      'blue',
      [x0, 9.0, 10.55],
      [x1, 9.0, 10.55],
      [x1, 10.2, 7.6],
      [x0, 10.2, 7.6],
      [0, 1, 0.4],
      BLUE,
    );
    quad(
      out,
      'cream',
      [x0, ROOF, 10.35],
      [x1, ROOF, 10.35],
      [x1, 9.0, 10.35],
      [x0, 9.0, 10.35],
      [0, 0, 1],
      CREAM,
    );
    quad(
      out,
      'cream',
      [x0, 9.0, 10.35],
      [x1, 9.0, 10.35],
      [x1, 9.0, 10.55],
      [x0, 9.0, 10.55],
      DOWN,
      SHADE,
    );
    quad(
      out,
      'cream',
      [x0, ROOF, 7.6],
      [x1, ROOF, 7.6],
      [x1, 10.2, 7.6],
      [x0, 10.2, 7.6],
      [0, 0, -1],
      CREAM,
    );
    const x = k > 0 ? x1 : x0;
    tri(out, 'cream', [x, 9.0, 10.35], [x, 10.2, 7.6], [x, 9.0, 7.6], [k, 0, 0], CREAM);
    quad(
      out,
      'cream',
      [x, ROOF, 10.35],
      [x, ROOF, 7.6],
      [x, 9.0, 7.6],
      [x, 9.0, 10.35],
      [k, 0, 0],
      CREAM,
    );
  }
}

export function buildMaster(out) {
  wings(out, 2);
  middle(out, 2);
  keep(out, 2);
  mainTower(out, 2);
  towers(out, 2);
}
export function buildDistrict(out) {
  wings(out, 1);
  middle(out, 1);
  keep(out, 1);
  mainTower(out, 1);
  towers(out, 1);
}
export function buildSkyline(out) {
  wings(out, 0);
  middle(out, 0);
  keep(out, 0);
  mainTower(out, 0);
  towers(out, 0);
}
