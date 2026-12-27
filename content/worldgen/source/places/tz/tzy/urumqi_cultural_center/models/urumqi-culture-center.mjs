/**
 * Urumqi Cultural Center. +X is east and +Z is south, meters, origin at the anchor of the placement beside the tower,
 * height 0 at the paving of the plaza. Six halls stand like petals around a tower with three lobes.
 * Every hall is one metal strip: a plumb end wall toward the tower bends over into a roof that rises outward and ends
 * in an oval rim; under it stands a drum of dark glass with fins that leans outward.
 * Positions, directions, lengths and widths follow the mapped outlines (OpenStreetMap ways 1257368052 to 1257368055
 * and 1257368057 to 1257368059). Heights were read from open photographs whose viewpoints were solved against them.
 */
export const surfaces = {
  metal: { slot: 'wall', graph: 'metal_painted', roughness: 0.4, metallic: 0.35 },
  steel: { slot: 'trim', graph: 'metal_painted', roughness: 0.55, metallic: 0.2 },
  roof: { slot: 'roof', graph: 'metal_painted', roughness: 0.42, metallic: 0.35 },
  stone: { slot: 'foundation', graph: 'stone_granite', roughness: 0.85 },
  glass: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'Dark green curtain wall',
    roughness: 0.18,
  },
};
/** A color seen on the building, as sRGB bytes, divided by the mean of the texture it is multiplied with. */
const paint = (rgb, mean = [1, 1, 1]) => rgb.map((v, i) => Math.min(1, (v / 255) ** 2.2 / mean[i]));
const PAINTED = [0.91, 0.91, 0.91],
  GRANITE = [0.7, 0.7, 0.7];
const SILVER = paint([176, 181, 187], PAINTED),
  JOINT = paint([132, 137, 144], PAINTED),
  SOFFIT = paint([104, 109, 113], PAINTED),
  STRUT = paint([92, 97, 101], PAINTED),
  DARK = paint([44, 49, 53], PAINTED),
  FIN = paint([30, 35, 38], PAINTED),
  PALE = paint([206, 208, 208], PAINTED),
  STONE = paint([172, 171, 166], GRANITE),
  GLASS = paint([72, 100, 119]),
  /** Glass and fins together, for the far levels. */
  DRUM = paint([68, 92, 108]),
  DOOR = paint([22, 28, 31]),
  TOWER = paint([78, 94, 98]),
  /** Shaded slits of the tower, for the far level. */
  SLIT = paint([52, 60, 63]),
  HOOD = paint([112, 119, 123], PAINTED),
  LINE = paint([104, 120, 124], PAINTED),
  CROWN = paint([92, 110, 117]);
const FOOT = -1.5;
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
/** Smooth curve through [position, value] pairs, flat outside of them. */
function through(points, v) {
  if (v <= points[0][0]) return points[0][1];
  for (let i = 0; i + 1 < points.length; i++) {
    const [a, b] = [points[i], points[i + 1]];
    if (v > b[0]) continue;
    const t = (v - a[0]) / (b[0] - a[0]),
      before = points[i - 1] ?? a,
      after = points[i + 2] ?? b,
      m0 = i ? ((b[1] - before[1]) / (b[0] - before[0])) * (b[0] - a[0]) : 0,
      m1 = i + 2 < points.length ? ((after[1] - a[1]) / (after[0] - a[0])) * (b[0] - a[0]) : 0;
    return (
      a[1] * (1 + 2 * t) * (1 - t) ** 2 +
      m0 * t * (1 - t) ** 2 +
      b[1] * t * t * (3 - 2 * t) +
      m1 * t * t * (t - 1)
    );
  }
  return points.at(-1)[1];
}
const TALL = {
  h1: 24.6,
  bend: 13,
  back: 3.2,
  inner: 42,
  outer: 48.5,
  rim: [3.3, 4.7],
  drum: [5, 35.5],
};
/**
 * The halls: middle of the end wall, the way it faces, length, half widths (end wall, roof at the end wall, widest),
 * heights and the arch (half width, spring).
 */
const HALLS = [
  // Museum, exhibition hall, planning hall, library and art museum, concert hall, Grand Theatre.
  { x: -98.7, z: -3.2, deg: 91, L: 119.5, b: 24.4, w0: 28.3, wm: 44, arch: [6.8, 17.2], ...TALL },
  {
    x: -46.7,
    z: 48.5,
    deg: 130.1,
    L: 117.5,
    b: 24.9,
    w0: 26.3,
    wm: 41.3,
    arch: [4.65, 19.5],
    ...TALL,
  },
  {
    x: -35.9,
    z: -44.4,
    deg: 52.5,
    L: 133.5,
    b: 21.6,
    w0: 22.2,
    wm: 43.6,
    arch: [4.65, 19.5],
    ...TALL,
  },
  {
    x: 43.5,
    z: 35.8,
    deg: -133.8,
    L: 101,
    b: 20,
    w0: 20.1,
    wm: 37.4,
    arch: [5, 17],
    ...TALL,
    back: 4.4,
    inner: 41.8,
    outer: 49.5,
  },
  {
    x: 54.6,
    z: -47.4,
    deg: -52.9,
    L: 116,
    b: 22.3,
    w0: 22.4,
    wm: 40.4,
    arch: [6.35, 9.5],
    h1: 16.5,
    bend: 12,
    back: 3.2,
    inner: 33,
    outer: 39,
    rim: [3.2, 4.4],
    drum: [5, 26.5],
  },
  {
    x: 109.6,
    z: 5.6,
    deg: -90,
    L: 156.5,
    b: 24.8,
    w0: 25.3,
    wm: 54,
    arch: [8.7, 4.3],
    h1: 20,
    bend: 12,
    back: 3.2,
    inner: 32.8,
    outer: 37.3,
    rim: [3.1, 3.3],
    drum: [9.6, 27.8],
    terrace: true,
  },
];
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
/** Half width of an oval strip at a fraction of its length: `w0` at the straight end, `wm` in the middle, 0 at the tip. */
const oval = (f, w0, wm) =>
  f < 0.5
    ? w0 + (wm - w0) * Math.sin(Math.PI * f)
    : wm * Math.sqrt(Math.max(0, 1 - (2 * f - 1) ** 2));
/** Fractions along an oval: even steps to the middle, then even turns to the tip. */
const steps = (from, near, far) => [
  ...Array.from({ length: near }, (_, i) => from + ((0.5 - from) * i) / near),
  ...Array.from({ length: far + 1 }, (_, i) => 0.5 + 0.5 * Math.sin((Math.PI / 2) * (i / far))),
];

/** Profile and widths of the metal strip of one hall. */
function strip(H, detail) {
  const { back } = H,
    turn = [2, 3, 6][detail],
    thick = (u) => H.rim[0] + ((H.rim[1] - H.rim[0]) * (u - H.bend)) / (H.L - H.bend),
    roofAt = (u) => H.inner + ((H.outer - H.inner) * (u - H.bend)) / (H.L - H.bend),
    half = (u) => {
      const w = oval(u / H.L, H.w0, H.wm),
        t = Math.min(1, u / H.bend);
      return H.b + (w - H.b) * t * t * (3 - 2 * t);
    },
    outer = [
      [0, FOOT],
      [0, H.h1],
    ],
    inner = [
      [back, FOOT],
      [back, H.h1],
    ];
  for (let i = 1; i <= turn; i++) {
    const a = (Math.PI / 2) * (i / turn);
    outer.push([H.bend * (1 - Math.cos(a)), H.h1 + (H.inner - H.h1) * Math.sin(a)]);
    inner.push([
      H.bend - (H.bend - back) * Math.cos(a),
      H.h1 + (H.inner - H.rim[0] - H.h1) * Math.sin(a),
    ]);
  }
  for (const f of steps(H.bend / H.L, [1, 2, 3][detail], [3, 5, 9][detail]).slice(1)) {
    const u = f * H.L;
    outer.push([u, roofAt(u)]);
    inner.push([u, roofAt(u) - thick(u)]);
  }
  return { outer, inner, half, roofAt, thick, turn, back };
}
/** Lower side of the strip at a distance from the end wall. */
function under(H, S, u) {
  if (u >= H.bend) return S.roofAt(u) - S.thick(u);
  const t = (H.bend - u) / (H.bend - S.back);
  return H.h1 + (H.inner - H.rim[0] - H.h1) * Math.sqrt(Math.max(0, 1 - t * t));
}
function hall(out, H, detail) {
  const F = frame(H.x, H.z, H.deg),
    P = (u, v, y) => at(F, v, y, -u),
    S = strip(H, detail),
    { outer, inner, half } = S,
    away = neg(F.n);
  // End wall with its arch.
  const [ah, spring] = H.arch;
  if (detail) {
    wall(out, 'metal', F, -H.b, H.b, FOOT, H.h1, 0, SILVER, [
      {
        s: 0,
        half: ah,
        sill: 0,
        spring,
        rise: ah,
        n: detail > 1 ? 14 : 6,
        depth: 6.5,
        back: ['glass', DOOR],
      },
    ]);
    if (detail > 1) {
      // Pale band over the doors, posts and fins behind the arch.
      const B = { ...F, o: at(F, 0, 0, -6.5) };
      slab(out, 'metal', B, [-ah, ah], [3.6, 5], [0, 0.35], SILVER, 'blr');
      for (let h = 7; h < spring + ah * 0.8; h += 1.7) {
        const r = h > spring ? Math.sqrt(ah * ah - (h - spring) ** 2) : ah;
        panel(out, 'steel', B, -r, r, h, h + 0.35, 0.12, FIN);
      }
      for (let i = 0; i <= 6; i++)
        panel(
          out,
          'steel',
          B,
          -ah * 0.7 + (i * ah * 1.4) / 6 - 0.06,
          -ah * 0.7 + (i * ah * 1.4) / 6 + 0.06,
          0,
          3.6,
          0.08,
          STRUT,
        );
    }
  } else {
    panel(out, 'metal', F, -H.b, H.b, FOOT, H.h1, 0, SILVER);
    panel(out, 'glass', F, -ah, ah, 0, spring + ah * 0.8, 0.1, DOOR);
  }
  // Strip: outside, soffit and the edge on both sides.
  for (let i = 0; i + 1 < outer.length; i++) {
    const [a, b, c, d] = [outer[i], outer[i + 1], inner[i], inner[i + 1]],
      [wa, wb] = [half(a[0]), half(b[0])],
      up = [F.n[0] * (b[1] - a[1]), b[0] - a[0], F.n[2] * (b[1] - a[1])];
    if (i)
      quad(
        out,
        i > S.turn ? 'roof' : 'metal',
        P(a[0], -wa, a[1]),
        P(a[0], wa, a[1]),
        P(b[0], wb, b[1]),
        P(b[0], -wb, b[1]),
        up,
        SILVER,
      );
    if (i)
      quad(
        out,
        'steel',
        P(c[0], -wa, c[1]),
        P(c[0], wa, c[1]),
        P(d[0], wb, d[1]),
        P(d[0], -wb, d[1]),
        neg(up),
        SOFFIT,
      );
    for (const k of [-1, 1]) {
      const face = [
        F.s[0] * k * (b[0] - a[0] + 0.01) - F.n[0] * (wa - wb),
        0,
        F.s[2] * k * (b[0] - a[0] + 0.01) - F.n[2] * (wa - wb),
      ];
      quad(
        out,
        'metal',
        P(a[0], k * wa, a[1]),
        P(b[0], k * wb, b[1]),
        P(d[0], k * wb, d[1]),
        P(c[0], k * wa, c[1]),
        face,
        SILVER,
      );
      if (!i)
        quad(
          out,
          'steel',
          P(S.back, k * H.b, FOOT),
          P(S.back, k * (H.b - 5), FOOT),
          P(S.back, k * (H.b - 5), H.h1),
          P(S.back, k * H.b, H.h1),
          away,
          SOFFIT,
        );
    }
  }
  drum(out, H, S, P, F, detail);
  if (detail > 1) joints(out, H, S, P, F);
}
/** Leaning glass drum with fins, its glazed foot, the set-back core and the struts under the roof. */
function drum(out, H, S, P, F, detail) {
  const [y0, y1] = H.drum,
    list = steps(0, [1, 2, 4][detail], [3, 5, 8][detail]),
    n = list.length - 1,
    /** One point of a ring: k is the side, w0 and wm the half widths, L the end. */
    ring = (f, k, w0, wm, L, y) => P(S.back + f * (L - S.back), k * oval(f, w0, wm), y),
    /** The inner end stays within the metal strip where the strip bends over. */
    into = (f, y, p) => {
      if (f || y <= H.h1) return p;
      const t = (y - H.h1) / (H.inner - H.rim[0] - H.h1),
        d = 0.6 * (H.bend - S.back) * (1 - Math.sqrt(1 - t * t));
      return p.map((v, j) => v - F.n[j] * d);
    },
    high = (f, k, y = y1) => into(f, y, ring(f, k, H.b - 2.5, H.wm - 5, H.L - 10.5, y)),
    low = (f, k, y = y0) => ring(f, k, H.b - 4, H.wm - 9.5, H.L - 15.5, y),
    foot = (f, k, y) => ring(f, k, H.b - 5, H.wm - 12.5, H.L - 18.5, y),
    lean = (f, k, y) =>
      into(
        f,
        y,
        mix(low(f, k, y), ring(f, k, H.b - 2.5, H.wm - 5, H.L - 10.5, y), (y - y0) / (y1 - y0)),
      ),
    each = (fn) => {
      for (const k of [-1, 1])
        for (let i = 0; i < n; i++) {
          const [f, g] = [list[i], list[i + 1]],
            a = low(f, k),
            b = low(g, k),
            l = Math.hypot(b[0] - a[0], b[2] - a[2]),
            s = P(0, k, 0).map((v, j) => v - P(0, 0, 0)[j]);
          let o = [b[2] - a[2], 0, a[0] - b[0]].map((v) => v / l);
          if (dot(o, i + 1 < n ? s : [-F.n[0] + s[0], 0, -F.n[2] + s[2]]) < 0) o = neg(o);
          fn(f, g, k, o);
        }
    },
    out3 = (p, o, d) => p.map((v, j) => v + o[j] * d);
  const rows = [0, 5, 18][detail],
    pitch = rows ? (y1 - y0) / rows : 0;
  each((f, g, k, o) => {
    const band = (slot, h0, h1, d, tint) =>
      quad(
        out,
        slot,
        out3(lean(f, k, h0), o, d),
        out3(lean(g, k, h0), o, d),
        out3(lean(g, k, h1), o, d),
        out3(lean(f, k, h1), o, d),
        o,
        tint,
      );
    if (detail !== 1) band('glass', y0, y1, 0, detail ? GLASS : DRUM);
    for (let r = 0; r < rows; r++) {
      const [h0, h1, h2] = [r, r + 0.3, r + 1].map((v) => y0 + v * pitch);
      band('steel', h0, h1, detail > 1 ? 0.3 : 0, FIN);
      if (detail < 2) band('glass', h1, h2, 0, GLASS);
    }
    if (!detail) {
      quad(out, 'glass', low(f, k, FOOT), low(g, k, FOOT), low(g, k), low(f, k), o, DOOR);
      return;
    }
    quad(out, 'steel', low(f, k), low(g, k), foot(g, k, y0), foot(f, k, y0), DOWN, DARK);
    quad(out, 'glass', foot(f, k, FOOT), foot(g, k, FOOT), foot(g, k, y0), foot(f, k, y0), o, DOOR);
    if (detail > 1)
      quad(
        out,
        'steel',
        out3(high(f, k, y1 - 0.02), o, 0.3),
        out3(high(g, k, y1 - 0.02), o, 0.3),
        high(g, k, y1 + 0.35),
        high(f, k, y1 + 0.35),
        [o[0], 1, o[2]],
        STRUT,
      );
  });
  // Terrace on the drum and the core that carries the roof.
  for (let i = 0; i < n; i++)
    quad(
      out,
      'steel',
      high(list[i], -1),
      high(list[i], 1),
      high(list[i + 1], 1),
      high(list[i + 1], -1),
      UP,
      DARK,
    );
  const core = steps(0.12, detail ? 2 : 1, [2, 3, 5][detail]),
    end = H.L - 26,
    c = (f, k, top) => {
      const u = S.back + f * (end - S.back);
      return P(u, k * oval(f, H.b - 7, H.wm - 15), top ? under(H, S, u) + 0.2 : y1);
    };
  for (const k of [-1, 1])
    for (let i = 0; i + 1 < core.length; i++) {
      const [f, g] = [core[i], core[i + 1]],
        a = c(f, k),
        b = c(g, k),
        m = [(a[0] + b[0]) / 2, 0, (a[2] + b[2]) / 2],
        q = P(S.back + 0.45 * (end - S.back), 0, 0);
      quad(out, 'steel', a, b, c(g, k, true), c(f, k, true), [m[0] - q[0], 0, m[2] - q[2]], DARK);
    }
  if (detail < 2) return;
  for (const k of [-1, 1])
    for (const f of [0.32, 0.52, 0.72, 0.9]) {
      const u = S.back + f * (H.L - 14 - S.back),
        v = k * oval(f, H.b - 6, H.wm - 8.5);
      for (const [du, dv] of [
        [-4.5, 0],
        [4.5, 0],
        [0, 3.8],
        [0, -3.8],
      ])
        strut(out, P(u, v, y1), P(u + du, v + dv, under(H, S, u + du) + 0.1), 0.2);
    }
}
/** Thin rod with three sides. */
function strut(out, a, b, r) {
  const d = unit(sub(b, a)),
    e = unit(cross(d, Math.abs(d[1]) > 0.9 ? [1, 0, 0] : UP)),
    g = cross(d, e),
    p = (o, i) =>
      o.map(
        (v, j) =>
          v + r * (e[j] * Math.cos((i * 2 * Math.PI) / 3) + g[j] * Math.sin((i * 2 * Math.PI) / 3)),
      );
  for (let i = 0; i < 3; i++) {
    const m = p([0, 0, 0], i + 0.5);
    quad(out, 'steel', p(a, i), p(a, i + 1), p(b, i + 1), p(b, i), m, STRUT);
  }
}
/** Joints between the metal panels: along the strip and across it. */
function joints(out, H, S, P, F) {
  const w = 0.09,
    lift = 0.04,
    [ah, spring] = H.arch,
    { outer, half, turn } = S,
    gap = H.b / 5,
    many = Math.floor(H.wm / gap),
    /** Line across at a point of the profile, `t` its direction. */
    across = (u, y, dir, v0, v1) => {
      const n = [-dir[1], dir[0]],
        p = (v, e) => P(u + n[0] * lift + dir[0] * e, v, y + n[1] * lift + dir[1] * e);
      quad(
        out,
        'steel',
        p(v0, -w),
        p(v1, -w),
        p(v1, w),
        p(v0, w),
        [-F.n[0] * n[0], n[1], -F.n[2] * n[0]],
        JOINT,
      );
    };
  for (let y = 2.4; y < H.h1 - 0.5; y += 2.4) {
    if (y > spring + ah + 0.2) across(0, y, [0, 1], -H.b, H.b);
    else {
      const r = (y > spring ? Math.sqrt(ah * ah - (y - spring) ** 2) : ah) + 0.05;
      across(0, y, [0, 1], -H.b, -r);
      across(0, y, [0, 1], r, H.b);
    }
  }
  for (let i = 1; i <= turn; i++) {
    const [a, b] = [outer[i], outer[i + 1]],
      l = Math.hypot(b[0] - a[0], b[1] - a[1]),
      dir = [(b[0] - a[0]) / l, (b[1] - a[1]) / l],
      u = (a[0] + b[0]) / 2,
      v = (half(a[0]) + half(b[0])) / 2;
    across(u, (a[1] + b[1]) / 2, dir, -v, v);
  }
  for (let u = H.bend + 6; u < H.L - 6; u += 9) {
    const v = Math.min(half(u), oval(u / H.L, H.w0, H.wm)) * 0.985;
    across(u, S.roofAt(u), unit2(H.L - H.bend, H.outer - H.inner), -v, v);
  }
  for (let i = -many; i <= many; i++) {
    const v = i * gap,
      a = Math.abs(v);
    if (a < H.b - 0.5) {
      const from = a < ah ? spring + Math.sqrt(ah * ah - v * v) + 0.05 : 0;
      quad(
        out,
        'steel',
        at(F, v - w, from, lift),
        at(F, v + w, from, lift),
        at(F, v + w, H.h1, lift),
        at(F, v - w, H.h1, lift),
        F.n,
        JOINT,
      );
    }
    for (let j = 1; j <= turn; j++) {
      const [p, q] = [outer[j], outer[j + 1]];
      if (a > Math.min(half(p[0]), half(q[0])) - 0.3) continue;
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]),
        n = [-(q[1] - p[1]) / l, (q[0] - p[0]) / l],
        e = (o, s) => P(o[0] + n[0] * lift, s, o[1] + n[1] * lift);
      quad(
        out,
        'steel',
        e(p, v - w),
        e(p, v + w),
        e(q, v + w),
        e(q, v - w),
        [-F.n[0] * n[0], n[1], -F.n[2] * n[0]],
        JOINT,
      );
    }
    if (a > H.wm - 1) continue;
    // On the roof a joint runs between the two points where the oval is wide enough.
    let u0 = H.bend;
    while (half(u0) < a + 0.4 && u0 < H.L / 2) u0 += 1;
    const u1 = H.L * (0.5 + 0.5 * Math.sqrt(1 - (a / H.wm) ** 2)) - 1.2,
      r = (u, s) => P(u, s, S.roofAt(u) + lift);
    if (u1 > u0 + 2)
      quad(out, 'steel', r(u0, v - w), r(u0, v + w), r(u1, v + w), r(u1, v - w), UP, JOINT);
  }
}
const unit2 = (x, y) => [x / Math.hypot(x, y), y / Math.hypot(x, y)];
/** Podium, arcade and pale terrace around the Grand Theatre. */
function terrace(out, H, detail) {
  const F = frame(H.x, H.z, H.deg),
    P = (u, v, y) => at(F, v, y, -u),
    list = steps(0.16, detail > 1 ? 3 : 1, [2, 4, 8][detail]),
    p = (f, k, inset, y) => {
      const L = H.L - 3 - inset;
      return P(f * L, k * (oval(f, H.b, H.wm - 3.5) - inset * (f < 0.99 ? 1 : 0)), y);
    },
    /** Inner edge of the terrace, just behind the foot of the drum. */
    deck = (f, k) => P(f * (H.L - 20), k * oval(f, H.b - 5.5, H.wm - 13.5), 7.6),
    mid = P(H.L / 2, 0, 0);
  for (const k of [-1, 1])
    for (let i = 0; i + 1 < list.length; i++) {
      const [f, g] = [list[i], list[i + 1]],
        a = p(f, k, 0, 0),
        b = p(g, k, 0, 0),
        face = [(a[0] + b[0]) / 2 - mid[0], 0, (a[2] + b[2]) / 2 - mid[2]],
        wallBand = (slot, inset, y0, y1, tint) =>
          quad(
            out,
            slot,
            p(f, k, inset, y0),
            p(g, k, inset, y0),
            p(g, k, inset, y1),
            p(f, k, inset, y1),
            face,
            tint,
          ),
        ring = (i0, i1, y, up, tint) =>
          quad(
            out,
            'stone',
            p(f, k, i0, y),
            p(g, k, i0, y),
            p(g, k, i1, y),
            p(f, k, i1, y),
            up ? UP : DOWN,
            tint,
          );
      wallBand('stone', 0, 5.4, 7.6, STONE);
      quad(out, 'stone', p(f, k, 0, 7.6), p(g, k, 0, 7.6), deck(g, k), deck(f, k), UP, STONE);
      if (!detail) {
        wallBand('stone', 0, FOOT, 1.1, STONE);
        wallBand('glass', 0, 1.1, 5.4, DOOR);
        continue;
      }
      wallBand('stone', 0, FOOT, 1.1, STONE);
      ring(0, 5, 1.1, true, STONE);
      ring(0, 5, 5.4, false, STONE);
      wallBand('glass', 5, 1.1, 5.4, DOOR);
      if (detail < 2) continue;
      // Two square columns to a field and the rail of the terrace.
      for (const t of [0.25, 0.75]) {
        const c = mix(p(f, k, 0.8, 0), p(g, k, 0.8, 0), t);
        prism(
          out,
          'stone',
          [
            [c[0] - 0.45, c[2] - 0.45],
            [c[0] + 0.45, c[2] - 0.45],
            [c[0] + 0.45, c[2] + 0.45],
            [c[0] - 0.45, c[2] + 0.45],
          ],
          1.1,
          5.4,
          STONE,
          { top: false },
        );
      }
      wallBand('steel', 0.3, 8.55, 8.67, STRUT);
    }
  for (const k of [-1, 1]) {
    const f = list[0];
    const i = deck(f, k);
    quad(out, 'stone', p(f, k, 0, FOOT), [i[0], FOOT, i[2]], i, p(f, k, 0, 7.6), F.n, STONE);
  }
}

/** Middle of the tower and the outline of one lobe from its tip to the valley: shaft [side, out], crown [degrees, radius]. */
const T = [5.5, -9],
  SHAFT = [
    [0, 21.5],
    [3.2, 20.3],
    [5.3, 17],
    [6.2, 13],
    [6.3, 9.9],
    [9, 5.2],
  ],
  WIDE = [
    [0, 39],
    [15, 38.2],
    [29, 34.8],
    [41, 30.3],
    [50, 27],
    [60, 26],
  ],
  /** Height and how far the shaft has turned into the crown; straight between these heights. */
  FLARE = [
    [31, 0],
    [40, 0.05],
    [44, 0.18],
    [48, 0.34],
    [52, 0.52],
    [56, 0.69],
    [60, 0.85],
    [63.6, 1],
  ],
  /** Top of the tower: height, share of the crown outline, share of a round plan. */
  DOME = [
    [68.6, 0.92, 0],
    [71.4, 0.67, 0.35],
    [74, 0.45, 0.7],
    [76.2, 0.27, 1],
    [77.3, 0.13, 1],
  ],
  TIP = 77.7;
/** Point of the tower skin: lobe 0 to 2 (south, east, west), side, step in the outline, height; `d` moves it out. */
function skin(lobe, side, j, y, d = 0) {
  const n = FLARE.findIndex((q) => q[0] >= y),
    g =
      n < 0
        ? 1
        : n
          ? FLARE[n - 1][1] +
            ((FLARE[n][1] - FLARE[n - 1][1]) * (y - FLARE[n - 1][0])) /
              (FLARE[n][0] - FLARE[n - 1][0])
          : 0,
    a = lobe * 120 * DEG,
    [phi, r] = WIDE[j];
  let x = SHAFT[j][0] * (1 - g) + r * Math.sin(phi * DEG) * g,
    z = SHAFT[j][1] * (1 - g) + r * Math.cos(phi * DEG) * g;
  if (y > 63.6) {
    const k = DOME.findIndex((q) => q[0] >= y - 1e-6),
      [, share, round] = DOME[k < 0 ? DOME.length - 1 : k],
      q = r * (1 - round) + 33 * round;
    x = q * share * Math.sin(phi * DEG);
    z = q * share * Math.cos(phi * DEG);
  }
  const l = Math.hypot(x, z) || 1;
  x = side * x * (1 + d / l);
  z *= 1 + d / l;
  return [T[0] + x * Math.cos(a) + z * Math.sin(a), y, T[1] - x * Math.sin(a) + z * Math.cos(a)];
}
function tower(out, detail) {
  const use = [
      [1, 5],
      [0, 2, 4, 5],
      [0, 1, 2, 3, 4, 5],
    ][detail],
    /** Pairs of neighbours in one lobe: [side, step] from valley to valley. */
    round = [
      ...[...use].reverse().map((j) => [-1, j]),
      ...use.filter((j) => j || !use.includes(0)).map((j) => [1, j]),
    ],
    rows = [
      [40, 52, 63.6],
      [40, 46, 54, 63.6],
      [40, 44, 48, 52, 56, 60, 63.6],
    ][detail],
    dome = detail > 1 ? DOME : [DOME[0], DOME[2]],
    out3 = (...p) => {
      const c = p.reduce((s, q) => s.map((v, i) => v + q[i] / p.length), [0, 0, 0]);
      return [c[0] - T[0], 0, c[2] - T[1]];
    },
    face = (slot, a, b, c, d, tint, lift = 0) => {
      const o = out3(a, b, c, d);
      quad(out, slot, a, b, c, d, [o[0], lift, o[2]], tint);
    };
  for (let lobe = 0; lobe < 3; lobe++) {
    for (let i = 0; i + 1 < round.length; i++) {
      const [[ka, a], [kb, b]] = [round[i], round[i + 1]],
        s = (y, d) => skin(lobe, ka, a, y, d),
        t = (y, d) => skin(lobe, kb, b, y, d),
        slit = a === 5 || b === 5;
      // Shaft: glass in front, open slits between the lobes.
      if (!slit || !detail)
        for (const [h0, h1] of [
          [FOOT, 31],
          [31, 40],
        ])
          face('glass', s(h0), t(h0), t(h1), s(h1), slit ? SLIT : TOWER);
      let y = 40;
      for (const h of rows.slice(1)) {
        face('glass', s(y), t(y), t(h), s(h), TOWER);
        y = h;
      }
      for (const [h] of dome) {
        face('glass', s(y), t(y), t(h), s(h), CROWN, 30);
        y = h;
      }
      tri(out, 'glass', s(y), t(y), [T[0], TIP, T[1]], UP, CROWN);
    }
    if (detail) slits(out, lobe, detail);
    if (detail > 1) lines(out, lobe, round);
  }
}
/** Tall pointed slits between the lobes with the dark core and the pale hood behind them. */
function slits(out, lobe, detail) {
  const n = detail > 1 ? 5 : 2,
    next = (lobe + 1) % 3,
    corner = (l, k, y) => skin(l, k, 4, y),
    valley = (y) => skin(lobe, 1, 5, y),
    m = valley(31),
    n0 = unit([m[0] - T[0], 0, m[2] - T[1]]),
    line = Array.from({ length: n + 1 }, (_, i) => {
      const t = i / n;
      return [t, 31 + 9 * (0.65 * Math.sqrt(1 - (1 - t) ** 2) + 0.35 * t)];
    }),
    back = (p, d) => p.map((v, i) => v - n0[i] * d),
    D = 5;
  for (const [l, k] of [
    [lobe, 1],
    [next, -1],
  ]) {
    const p = (t, y) => mix(corner(l, k, y), valley(y), t),
      inward = sub(m, corner(l, k, 31));
    for (let i = 0; i < n; i++) {
      const [a, b] = [line[i], line[i + 1]];
      if (a[1] < 40)
        quad(out, 'glass', p(a[0], a[1]), p(b[0], b[1]), p(b[0], 40), p(a[0], 40), n0, TOWER);
      // Hood: from the arch back and down to the head of the core.
      quad(
        out,
        'metal',
        p(a[0], a[1]),
        p(b[0], b[1]),
        back(p(b[0], Math.min(b[1], 37)), D),
        back(p(a[0], Math.min(a[1], 37)), D),
        [inward[0], -6, inward[2]],
        HOOD,
      );
      quad(
        out,
        'metal',
        back(p(a[0], 30), D),
        back(p(b[0], 30), D),
        back(p(b[0], Math.min(b[1], 37)), D),
        back(p(a[0], Math.min(a[1], 37)), D),
        n0,
        PALE,
      );
    }
    quad(out, 'glass', p(0, FOOT), p(0, 31), back(p(0, 31), D), back(p(0, FOOT), D), inward, TOWER);

    quad(
      out,
      'glass',
      back(p(0, FOOT), D),
      back(p(1, FOOT), D),
      back(p(1, 30), D),
      back(p(0, 30), D),
      n0,
      DOOR,
    );
    if (detail < 2) continue;
    for (const t of [0.35, 0.8]) {
      const q = back(p(t, 0), D - 0.12),
        G = { o: [q[0], 0, q[2]], s: [n0[2], 0, -n0[0]], n: n0 };
      panel(out, 'steel', G, -0.12, 0.12, FOOT, 30, 0, LINE);
    }
  }
}
/** Floor lines and posts on the glass of one lobe. */
function lines(out, lobe, round) {
  const w = 0.11,
    posts = [FOOT, 31, 40, 44, 48, 52, 56, 60, 63.6];
  for (let i = 0; i + 1 < round.length; i++) {
    const [[ka, a], [kb, b]] = [round[i], round[i + 1]],
      slit = a === 5 || b === 5;
    for (let y = slit ? 41.9 : 2.9; y < 63; y += 3.9) {
      const p = [
          skin(lobe, ka, a, y - w, 0.08),
          skin(lobe, kb, b, y - w, 0.08),
          skin(lobe, kb, b, y + w, 0.08),
          skin(lobe, ka, a, y + w, 0.08),
        ],
        o = [p[0][0] + p[1][0] - 2 * T[0], 0, p[0][2] + p[1][2] - 2 * T[1]];
      quad(out, 'steel', ...p, o, LINE);
    }
  }
  for (const [q, [k, j]] of round.entries()) {
    if (j === 5 && k < 0) continue;
    const near = [round[Math.max(0, q - 1)], round[Math.min(round.length - 1, q + 1)]].map(
        ([side, step]) => skin(lobe, side, step, 31),
      ),
      mid = skin(lobe, k, j, 31);
    for (let i = 0; i + 1 < posts.length; i++) {
      if (j === 5 && i < 2) continue;
      const a = skin(lobe, k, j, posts[i], 0.12),
        b = skin(lobe, k, j, posts[i + 1], 0.12),
        // Flat on the skin: square to the line between the neighbours, in the valley square to the way out.
        t = j === 5 ? [mid[2] - T[1], 0, T[0] - mid[0]] : sub(near[1], near[0]),
        l = Math.hypot(...t),
        s = t.map((v) => (v / l) * 0.09),
        e = [-s[2], 0, s[0]],
        o = dot(e, [mid[0] - T[0], 0, mid[2] - T[1]]) < 0 ? neg(e) : e;
      quad(
        out,
        'steel',
        sub(a, s),
        a.map((v, q) => v + s[q]),
        b.map((v, q) => v + s[q]),
        sub(b, s),
        o,
        LINE,
      );
    }
  }
}
/** Rail around the sunken court at the tower, open to the north, and the two long pavilions on the south plaza. */
function plaza(out, detail) {
  for (const [x0, x1, z0, z1, k] of [
    [-17.8, -7.8, 70, 105, 1],
    [21.4, 31.4, 61, 99, -1],
  ]) {
    const e = detail ? 0.4 : 0,
      box = (d) => [
        [x0 - d, z0 - d],
        [x1 + d, z0 - d],
        [x1 + d, z1 + d],
        [x0 - d, z1 + d],
      ];
    prism(out, 'stone', box(0), FOOT, 4.8, STONE, { top: false });
    if (detail) flat(out, 'stone', box(e), 4.8, STONE, false);
    prism(out, 'stone', box(e), 4.8, 5.4, STONE);
    const F = frame(k > 0 ? x1 : x0, (z0 + z1) / 2, 90 * k),
      l = (z1 - z0) / 2 - 2;
    panel(out, 'glass', F, -l, l, 0, 3.1, 0.06, DOOR);
    if (detail > 1)
      for (let s = -l; s <= l + 0.01; s += l / 8)
        panel(out, 'steel', F, s - 0.06, s + 0.06, 0, 3.1, 0.12, STRUT);
  }
  if (detail < 2) return;
  const n = 34,
    turn = 42,
    /** Degrees from north and radius along the rail. */
    path = [
      [26, 27],
      ...Array.from({ length: n + 1 }, (_, i) => [turn + ((360 - 2 * turn) * i) / n, 40]),
      [334, 27],
    ].map(([a, r]) => [T[0] + r * Math.sin(a * DEG), T[1] - r * Math.cos(a * DEG)]);
  for (let i = 0; i + 1 < path.length; i++) {
    const [a, b] = [path[i], path[i + 1]],
      l = Math.hypot(b[0] - a[0], b[1] - a[1]),
      F = {
        o: [a[0], 0, a[1]],
        s: [(b[0] - a[0]) / l, 0, (b[1] - a[1]) / l],
        n: [(b[1] - a[1]) / l, 0, -(b[0] - a[0]) / l],
      };
    slab(out, 'steel', F, [0, l], [1.02, 1.12], [-0.05, 0.05], STRUT, 'lr');
    prism(
      out,
      'steel',
      [
        [a[0] - 0.05, a[1] - 0.05],
        [a[0] + 0.05, a[1] - 0.05],
        [a[0] + 0.05, a[1] + 0.05],
        [a[0] - 0.05, a[1] + 0.05],
      ],
      -0.4,
      1.02,
      STRUT,
      { top: false },
    );
  }
}
function all(out, detail) {
  for (const H of HALLS) {
    hall(out, H, detail);
    if (H.terrace) terrace(out, H, detail);
  }
  tower(out, detail);
  plaza(out, detail);
}

export function buildMaster(out) {
  all(out, 2);
}
export function buildDistrict(out) {
  all(out, 1);
}
export function buildSkyline(out) {
  all(out, 0);
}
