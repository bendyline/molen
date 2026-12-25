/**
 * Vikram Sarabhai Library, IIM Ahmedabad (Louis Kahn): a tall block of plain brick at the head of the Louis Kahn
 * Plaza, with an oblique front wall, a deep recess holding a great round opening, a splayed wall with two arches,
 * a low range in front and a back wall gridded with deep openings.
 *
 * Model axes: +Z the front over the plaza (northwest), +X to the right as seen from there (southwest), y 0 the
 * brick terrace in front. Plan after OSM way 1007416227; heights and openings are measured on open photographs.
 */
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';

export const surfaces = {
  brick: { graph: 'brick', slot: 'wall', roughness: 0.9, metallic: 0 },
  concrete: { graph: 'concrete_plain', slot: 'trim', roughness: 0.86, metallic: 0 },
  deck: { graph: 'concrete_plain', slot: 'roof', roughness: 0.93, metallic: 0 },
  dark: {
    localRef: 'palette:#fefefe',
    name: 'Glazing, louvres and deep openings',
    slot: 'window',
    roughness: 0.6,
    metallic: 0.05,
  },
};

const brick = rgb('b3836a'),
  brick2 = rgb('a57760'),
  ring = rgb('a8775f'),
  old = rgb('9c7661'),
  concrete = rgb('cfc8b6'),
  deckTint = rgb('b3a493'),
  deckTint2 = rgb('a5836d'),
  hollow = rgb('3d3835'),
  glass = rgb('4a4d4e'),
  slat = rgb('2f2f30'),
  frameTint = rgb('6f5647');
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
const FOOT = -1.6,
  TOP = 17.6,
  ROOF = 15.3;
/** Mapped outline, from the left end of the front wall and on around the building. */
const P = [
  [-2.59, 17.85],
  [22.0, 17.86],
  [15.9, 10.9],
  [12.3, -23.4],
  [-14.3, -22.5],
  [-10.9, 12.1],
  [-15.0, 18.98],
  [-9.56, 24.67],
];
/** Front of the low range in front of the library. */
const LOW = [
  [-9.3, 26.8],
  [23.7, 23.3],
];
const LOWTOP = 3.58,
  LOWDECK = 3.1;

/** Wall frame from `a` to `b`, left to right as seen from outside. */
const edge = (a, b, y = 0) => frame(a[0], a[1], Math.atan2(a[1] - b[1], b[0] - a[0]) / DEG, y);
const span = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);
/** The outline moved inward by `d`, corners kept sharp. */
function inset(d) {
  const side = (a, b) => {
    const l = span(a, b);
    return [(b[1] - a[1]) / l, (a[0] - b[0]) / l];
  };
  return P.map((p, i) => {
    const u = side(P[(i + 7) % 8], p),
      v = side(p, P[(i + 1) % 8]),
      k = d / (1 + u[0] * v[0] + u[1] * v[1]);
    return [p[0] + (u[0] + v[0]) * k, p[1] + (u[1] + v[1]) * k];
  });
}

/** Wall field with a full circle cut out, its reveal and what stands behind it. */
function roundOpening(out, F, [s0, s1], [h0, h1], [cs, ch], r, depth, n, L) {
  const edgePoint = (a) => {
    const [x, y] = [Math.cos(a), Math.sin(a)],
      k = Math.min(
        x > 0 ? (s1 - cs) / x : (s0 - cs) / (x || -1e-9),
        y > 0 ? (h1 - ch) / y : (h0 - ch) / (y || -1e-9),
      );
    return [cs + x * k, ch + y * k];
  };
  const corners = [
    [s1, h0],
    [s1, h1],
    [s0, h1],
    [s0, h0],
  ].map(([s, h]) => Math.atan2(h - ch, s - cs));
  const angles = [
    ...Array.from({ length: n }, (_, i) => -Math.PI + (2 * Math.PI * i) / n),
    ...corners,
  ].sort((a, b) => a - b);
  angles.forEach((a, i) => {
    const b = i + 1 < angles.length ? angles[i + 1] : angles[0] + 2 * Math.PI;
    if (b - a < 1e-6) return;
    const c = (t, q = r) => [cs + q * Math.cos(t), ch + q * Math.sin(t)],
      m = (a + b) / 2,
      inward = [-Math.cos(m) * F.s[0], -Math.sin(m), -Math.cos(m) * F.s[2]];
    quad(
      out,
      'brick',
      at(F, ...edgePoint(a)),
      at(F, ...edgePoint(b)),
      at(F, ...c(b)),
      at(F, ...c(a)),
      F.n,
      brick,
    );
    quad(
      out,
      'brick',
      at(F, ...c(a)),
      at(F, ...c(b)),
      at(F, ...c(b), -depth),
      at(F, ...c(a), -depth),
      inward,
      frameTint,
    );
    tri(
      out,
      'dark',
      at(F, cs, ch, -depth),
      at(F, ...c(a), -depth),
      at(F, ...c(b), -depth),
      F.n,
      hollow,
    );
    if (L > 1)
      quad(
        out,
        'brick',
        at(F, ...c(a), 0.035),
        at(F, ...c(b), 0.035),
        at(F, ...c(b, r + 0.36), 0.035),
        at(F, ...c(a, r + 0.36), 0.035),
        F.n,
        ring,
      );
  });
  if (L < 2) return;
  const k = L > 2 ? 17 : 9;
  for (let i = 1; i < k; i++) {
    const s = -r + (2 * r * i) / k,
      h = Math.sqrt(r * r - (Math.abs(s) + 0.05) ** 2) - 0.02;
    slab(
      out,
      'dark',
      F,
      [cs + s - 0.045, cs + s + 0.045],
      [ch - h, ch + h],
      [-depth, 0.1 - depth],
      slat,
      'btu',
    );
  }
}
/** Concrete tie over an opening, with its ends turned up. */
function tie(out, F, s, half, y, h, L) {
  slab(out, 'concrete', F, [s - half, s + half], [y, y + h], [-0.3, 0.07], concrete, 'b');
  if (L > 1)
    for (const k of [-1, 1])
      slab(
        out,
        'concrete',
        F,
        [s + k * half - 0.17, s + k * half + 0.17],
        [y - 0.1, y + h + 0.42],
        [-0.1, 0.11],
        concrete,
        'b',
      );
}

/** Splayed wall left of the front: a half-round window over an arched door. */
function splayed(out, L) {
  const F = edge(P[7], P[0]),
    w = span(P[7], P[0]),
    m = 4.95,
    n = L > 2 ? 24 : L > 1 ? 16 : 10,
    y = LOWDECK - 0.1;
  if (!L) {
    panel(out, 'brick', F, 0, w, y, TOP, 0, brick);
    lunette(out, F, m, 10.93, 3.49, 3.42, 6, hollow);
    panel(out, 'dark', F, m - 1.88, m + 1.88, LOWTOP, 5.57, 0.05, hollow);
    return;
  }
  const window = {
      s: m,
      half: 3.49,
      sill: 10.93,
      spring: 10.9301,
      rise: 3.42,
      n,
      depth: 0.95,
      back: ['dark', glass],
      side: ['brick', brick2],
    },
    arched = {
      s: m,
      half: 2.34,
      sill: 6.04,
      spring: 6.0401,
      rise: 1.31,
      n,
      depth: 0.8,
      back: ['dark', hollow],
      side: ['brick', brick2],
    },
    door = {
      s: m,
      half: 1.89,
      sill: LOWDECK,
      spring: 5.57,
      rise: 0,
      depth: 0.8,
      back: ['dark', hollow],
      side: ['brick', brick2],
    };
  wall(out, 'brick', F, 0, w, y, 5.57, 0, brick, [door]);
  panel(out, 'brick', F, 0, m - 3.0, 5.57, 6.04, 0, brick);
  panel(out, 'brick', F, m + 3.0, w, 5.57, 6.04, 0, brick);
  tie(out, F, m, 3.0, 5.57, 0.47, L);
  wall(out, 'brick', F, 0, w, 6.04, 10.93, 0, brick, [arched]);
  wall(out, 'brick', F, 0, w, 10.93, TOP, 0, brick, [window]);
  if (L < 2) return;
  archBand(out, 'brick', F, window, 0.36, 0, 0.035, ring);
  archBand(out, 'brick', F, arched, 0.3, 0, 0.035, ring);
  for (const k of [-0.34, 0.34])
    slab(
      out,
      'dark',
      F,
      [m + k * 3.49 - 0.1, m + k * 3.49 + 0.1],
      [10.93, 10.93 + 3.1],
      [-0.95, -0.6],
      frameTint,
      'btu',
    );
  slab(out, 'dark', F, [m - 1.88, m + 1.88], [4.95, 5.03], [-0.8, -0.7], frameTint, 'blr');
}
/** Half-round dark field for the far levels. */
function lunette(out, F, s, h, half, rise, n, tint) {
  const l = arch(half, h, rise, n);
  for (let i = 0; i + 1 < l.length; i++)
    tri(
      out,
      'dark',
      at(F, s, h, 0.05),
      at(F, s + l[i][0], l[i][1], 0.05),
      at(F, s + l[i + 1][0], l[i + 1][1], 0.05),
      F.n,
      tint,
    );
}

/** Recess of the entrance: open to the left and closed by an oblique wall with the round opening. */
const RECESS = [9.18, 14.89],
  DEEP = 6.3,
  LINTEL = 15;
const SMALL = [
  [0.4, 2.17],
  [3.14, 4.94],
  [5.94, 7.81],
  [15.95, 17.82],
  [18.82, 20.69],
  [21.69, 23.56],
];
function front(out, L) {
  const F = edge(P[0], P[1]),
    w = span(P[0], P[1]),
    y = LOWDECK - 0.1,
    [r0, r1] = RECESS,
    mid = (r0 + r1) / 2;
  const small = SMALL.map(([a, b]) => ({
    s: (a + b) / 2,
    half: (b - a) / 2,
    sill: LOWDECK,
    spring: 4.82,
    rise: 0,
    depth: 0.7,
    back: ['dark', hollow],
    side: ['brick', brick2],
  }));
  if (L) {
    wall(out, 'brick', F, 0, r0, y, 6, 0, brick, small.slice(0, 3));
    wall(out, 'brick', F, r1, w, y, 6, 0, brick, small.slice(3));
  } else {
    panel(out, 'brick', F, 0, r0, y, 6, 0, brick);
    panel(out, 'brick', F, r1, w, y, 6, 0, brick);
    for (const o of small)
      panel(out, 'dark', F, o.s - o.half, o.s + o.half, LOWTOP, 4.82, 0.05, hollow);
  }
  panel(out, 'brick', F, 0, r0, 6, LINTEL, 0, brick);
  panel(out, 'brick', F, r1, w, 6, LINTEL, 0, brick);
  // Tie beam and the flat arch above it, through which the sky shows.
  const sky = {
    s: mid,
    half: 2.62,
    sill: 15.5,
    spring: 15.55,
    rise: 0.4,
    n: L > 1 ? 12 : 6,
    depth: 0.42,
    side: ['brick', brick2],
  };
  if (L) {
    tie(out, F, mid, (r1 - r0) / 2 + 0.36, LINTEL, 0.5, L);
    panel(out, 'brick', F, 0, r0 - 0.36, LINTEL, 15.5, 0, brick);
    panel(out, 'brick', F, r1 + 0.36, w, LINTEL, 15.5, 0, brick);
    wall(out, 'brick', F, 0, w, 15.5, TOP, 0, brick, [sky]);
  } else panel(out, 'brick', F, 0, w, LINTEL, TOP, 0, brick);
  // Side wall on the left, soffit, floor and the oblique wall.
  const a = at(F, r0, 0),
    b = at(F, r1, 0),
    c = at(F, r0, 0, -DEEP),
    G = edge([c[0], c[2]], [b[0], b[2]]),
    long = Math.hypot(r1 - r0, DEEP);
  quad(
    out,
    'brick',
    at(F, r0, y),
    at(F, r0, y, -DEEP),
    at(F, r0, LINTEL, -DEEP),
    at(F, r0, LINTEL),
    F.s,
    L ? brick2 : hollow,
  );
  tri(
    out,
    'concrete',
    [a[0], LINTEL, a[2]],
    [b[0], LINTEL, b[2]],
    [c[0], LINTEL, c[2]],
    DOWN,
    concrete,
  );
  const center = [long * 0.53, 10.26],
    r = 3.39;
  panel(out, 'brick', G, 0, long, y, 6, 0, brick);
  panel(out, 'brick', G, 0, long, 14, LINTEL, 0, brick);
  if (L) roundOpening(out, G, [0, long], [6, 14], center, r, 0.35, L > 2 ? 40 : L > 1 ? 28 : 16, L);
  else {
    panel(out, 'brick', G, 0, long, 6, 14, 0, brick);
    const q = (i) =>
      at(
        G,
        center[0] + r * Math.cos((i * Math.PI) / 5),
        center[1] + r * Math.sin((i * Math.PI) / 5),
        0.05,
      );
    for (let i = 1; i < 9; i++) tri(out, 'dark', q(0), q(i), q(i + 1), G.n, hollow);
  }
  if (L > 1)
    slab(out, 'dark', F, [r0 + 0.12, r0 + 1.0], [LOWDECK, 4.7], [-1.5, -1.4], frameTint, 'u');
}

/** Back wall: a grid of deep openings under flat brick arches. */
function back(out, L) {
  const F = edge(P[3], P[4]),
    w = span(P[3], P[4]),
    pitch = 1.48,
    wide = 1.11,
    s0 = (w - 16 * pitch) / 2;
  const rows = [2.3, 5.65, 9.0, 12.35];
  if (L < 2) {
    panel(out, 'brick', F, 0, w, FOOT, TOP, 0, brick);
    for (const h of rows)
      if (L)
        for (let i = 0; i < 17; i++)
          panel(
            out,
            'dark',
            F,
            s0 + i * pitch - wide / 2,
            s0 + i * pitch + wide / 2,
            h,
            h + 2.55,
            0.05,
            i < 2 ? brick2 : hollow,
          );
      else panel(out, 'dark', F, s0 - wide / 2, w - s0 + wide / 2, h, h + 2.55, 0.05, frameTint);
    return;
  }
  panel(out, 'brick', F, 0, w, FOOT, rows[0], 0, brick);
  rows.forEach((h, j) => {
    const open = Array.from({ length: 17 }, (_, i) => ({
      s: s0 + i * pitch,
      half: wide / 2,
      sill: h,
      spring: h + 2.55,
      rise: 0,
      depth: 0.75,
      back: i < 2 ? ['brick', brick2] : ['dark', hollow],
      side: ['brick', brick2],
    }));
    wall(out, 'brick', F, 0, w, h, h + 2.55, 0, brick, open);
    panel(out, 'brick', F, 0, w, h + 2.55, rows[j + 1] ?? TOP, 0, brick);
    open.forEach((o, i) => {
      if (L > 2)
        slab(
          out,
          'concrete',
          F,
          [o.s - 0.62, o.s + 0.62],
          [h - 0.06, h + 0.035],
          [-0.1, 0.05],
          concrete,
          'b',
        );
      quad(
        out,
        'brick',
        at(F, o.s - 0.56, h + 2.55, 0.03),
        at(F, o.s + 0.56, h + 2.55, 0.03),
        at(F, o.s + 0.68, h + 2.86, 0.03),
        at(F, o.s - 0.68, h + 2.86, 0.03),
        F.n,
        ring,
      );
      if (i < 2) panel(out, 'dark', F, o.s - 0.12, o.s + 0.45, h + 1.95, h + 2.5, -0.7, hollow);
      else if (L > 2)
        for (const q of [0.85, 1.7])
          slab(
            out,
            'dark',
            F,
            [o.s - 0.5, o.s + 0.5],
            [h + q, h + q + 0.05],
            [-0.75, -0.62],
            frameTint,
            'blr',
          );
    });
  });
}

/** Where two lines on the plan, each through two points, cross. */
function crossing([a, b], [c, d]) {
  const [ux, uz, vx, vz] = [b[0] - a[0], b[1] - a[1], d[0] - c[0], d[1] - c[1]],
    k = ((c[0] - a[0]) * vz - (c[1] - a[1]) * vx) / (ux * vz - uz * vx);
  return [a[0] + ux * k, a[1] + uz * k];
}

/** Low range along the terrace with square openings. */
function lowRange(out, L) {
  const [a, b] = LOW,
    F = edge(a, b),
    w = span(a, b),
    side = [[23.8, 17.86], P[1], P[0], P[7]];
  const doors = [
      [5.1, 6.95],
      [30.46, 32.4],
    ],
    windows = [
      [8.78, 10.65],
      [11.36, 13.2],
      [13.92, 15.78],
      [16.5, 18.36],
      [19.08, 20.95],
      [21.68, 23.55],
      [24.3, 26.17],
      [26.92, 28.8],
    ];
  const list = [...doors.map(([s, t]) => [s, t, 0]), ...windows.map(([s, t]) => [s, t, 0.12])];
  if (L)
    wall(
      out,
      'brick',
      F,
      0,
      w,
      0,
      LOWTOP,
      0,
      old,
      list.map(([s, t, sill]) => ({
        s: (s + t) / 2,
        half: (t - s) / 2,
        sill,
        spring: 1.9,
        rise: 0,
        depth: sill ? 0.55 : 1.2,
        back: ['dark', hollow],
        side: ['brick', brick2],
      })),
    );
  else {
    panel(out, 'brick', F, 0, w, 0, LOWTOP, 0, old);
    for (const [s, t, sill] of list) panel(out, 'dark', F, s, t, sill, 1.9, 0.05, hollow);
  }
  panel(out, 'brick', F, 0, w, FOOT, 0, 0, brick2);
  // Parapet all around and the deck in front of the library door.
  const t = 0.35,
    sides = [
      [P[7], a],
      [a, b],
      [b, side[0]],
      [side[0], P[1]],
    ],
    lines = sides.map(([p, q]) => {
      const n = edge(p, q).n;
      return [
        [p[0] - n[0] * t, p[1] - n[2] * t],
        [q[0] - n[0] * t, q[1] - n[2] * t],
      ];
    }),
    inner = [
      crossing([P[7], P[0]], lines[0]),
      crossing(lines[0], lines[1]),
      crossing(lines[1], lines[2]),
      crossing(lines[2], lines[3]),
      lines[3][1],
    ];
  sides.forEach(([p, q], i) => {
    const [u, v] = [inner[i], inner[i + 1]];
    if (i !== 1) panel(out, 'brick', edge(p, q), 0, span(p, q), FOOT, LOWTOP, 0, old);
    panel(out, 'brick', edge(v, u), 0, span(u, v), LOWDECK, LOWTOP, 0, brick2);
    quad(
      out,
      'brick',
      [p[0], LOWTOP, p[1]],
      [q[0], LOWTOP, q[1]],
      [v[0], LOWTOP, v[1]],
      [u[0], LOWTOP, u[1]],
      UP,
      old,
    );
  });
  panel(out, 'brick', edge(P[1], inner[4]), 0, t, LOWDECK, LOWTOP, 0, brick2);
  flat(out, 'deck', [...inner, P[1], P[0]], LOWDECK, deckTint2);
  const [r0, r1] = RECESS,
    M = edge(P[0], P[1]),
    [p, q, r] = [at(M, r0, 0), at(M, r1, 0), at(M, r0, 0, -DEEP)];
  flat(
    out,
    'deck',
    [
      [p[0], p[2]],
      [q[0], q[2]],
      [r[0], r[2]],
    ],
    LOWDECK,
    deckTint2,
  );
}

function library(out, L) {
  splayed(out, L);
  front(out, L);
  back(out, L);
  for (const [i, k] of [
    [1, 2],
    [2, 3],
    [4, 5],
    [5, 6],
  ])
    panel(out, 'brick', edge(P[i], P[k]), 0, span(P[i], P[k]), FOOT, TOP, 0, brick);
  // The left end has a small opening high up through which the sky shows.
  const E = edge(P[6], P[7]),
    e = span(P[6], P[7]),
    gap = {
      s: e - 2.7,
      half: 0.45,
      sill: 15.8,
      spring: 17.25,
      rise: 0,
      depth: 0.42,
      side: ['brick', brick2],
    };
  panel(out, 'brick', E, 0, e, FOOT, L ? 15.5 : TOP, 0, brick);
  if (L) wall(out, 'brick', E, 0, e, 15.5, TOP, 0, brick, [gap]);
  // Roof behind a high parapet.
  const t = 0.42,
    I = inset(t),
    G = edge(I[1], I[0]),
    g = span(I[1], I[0]);
  flat(out, 'deck', I, ROOF, deckTint);
  P.forEach((p, i) => {
    const k = (i + 1) % 8;
    quad(
      out,
      'brick',
      [p[0], TOP, p[1]],
      [P[k][0], TOP, P[k][1]],
      [I[k][0], TOP, I[k][1]],
      [I[i][0], TOP, I[i][1]],
      UP,
      brick2,
    );
    if (!L || (i && i !== 6))
      panel(out, 'brick', edge(I[k], I[i]), 0, span(I[k], I[i]), ROOF, TOP, 0, brick2);
  });
  if (L) {
    const F = edge(P[0], P[1]),
      m = at(F, (RECESS[0] + RECESS[1]) / 2, 0, -t),
      s = Math.hypot(m[0] - I[1][0], m[2] - I[1][1]);
    panel(out, 'brick', G, 0, g, ROOF, 15.5, 0, brick2);
    wall(out, 'brick', G, 0, g, 15.5, TOP, 0, brick2, [
      {
        s,
        half: 2.62,
        sill: 15.5,
        spring: 15.55,
        rise: 0.4,
        n: L > 1 ? 12 : 6,
        depth: 0,
        side: ['brick', brick2],
      },
    ]);
    const H = edge(I[7], I[6]),
      h = span(I[7], I[6]),
      c = at(E, gap.s, 0, -t);
    panel(out, 'brick', H, 0, h, ROOF, 15.5, 0, brick2);
    wall(out, 'brick', H, 0, h, 15.5, TOP, 0, brick2, [
      { ...gap, s: Math.hypot(c[0] - I[7][0], c[2] - I[7][1]), depth: 0 },
    ]);
  }
  // Raised box on the roof, seen over the front wall from the far end of the plaza.
  slab(out, 'brick', frame(0, 0, 0), [9.8, 14.4], [ROOF, 18.6], [0.5, 5.5], brick2, 'u');
  lowRange(out, L);
}
export const buildCloseup = (out) => library(out, 3);
export const buildStreet = (out) => library(out, 2);
export const buildDistrict = (out) => library(out, 1);
export const buildSkyline = (out) => library(out, 0);
