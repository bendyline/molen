/**
 * Brandreth Gate (Sialkoti Gate), Gujranwala: a brick city gate, painted dark maroon. A wide cusped arch
 * with a yellow edge stands before a plain pointed arch; a frame of white cartouches with the name runs around it, a
 * corbelled cornice closes the top, and a half octagon turret with rows of small niches stands on either side.
 *
 * Model axes: +Z the outer side toward Grand Trunk Road (north-northeast), x 0 the middle of the arch, z 0 the front
 * of the wall, y 0 the street. The front is solved from two open photographs, the turrets follow a photograph of 1869.
 */
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';

export const surfaces = {
  wall: { graph: 'brick', slot: 'wall', roughness: 0.9, metallic: 0 },
  roof: { graph: 'concrete_plain', slot: 'roof', roughness: 0.93, metallic: 0 },
  trim: {
    localRef: 'palette:#ffffff',
    name: 'White and yellow paint',
    slot: 'trim',
    roughness: 0.85,
    metallic: 0,
  },
  base: { graph: 'brick', slot: 'foundation', roughness: 0.93, metallic: 0 },
};

const maroon = rgb('7c454c'),
  maroonDeep = rgb('6a3a41'),
  mould = rgb('7f676d'),
  niche = rgb('8f7478'),
  shade = rgb('4f3a3d'),
  paint = rgb('55303a'),
  white = rgb('dcdcda'),
  ink = rgb('33333a'),
  yellow = rgb('c29a3e'),
  post = rgb('a8784a'),
  slab2 = rgb('8d8379');

/** Street, foot of the cornice, top of the wall, top of the turrets and of the low parts behind them. */
const FOOT = -1.2,
  EAVE = 7,
  TOP = 7.84,
  TURRET = 8.5,
  LOW = 7,
  REAR = -2.4,
  INNER = -0.47,
  HALF = 3.7;
/** The cusped arch on the front: points where two scallops meet, and the plain arch behind it. */
const CUSPS = [
    [2.82, 3.28],
    [2.77, 3.64],
    [2.75, 3.98],
    [2.66, 4.4],
    [2.47, 4.8],
    [2.14, 5.14],
    [1.68, 5.42],
    [1.02, 5.58],
    [0.42, 5.69],
    [0, 5.92],
  ],
  PLAIN = [
    [2.2, 3.3],
    [2.17, 3.72],
    [1.98, 4.11],
    [1.66, 4.35],
    [1.27, 4.52],
    [0.62, 4.74],
    [0, 4.97],
  ];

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
const FF = frame(0, 0, 0),
  BB = frame(0, 0, 180);
const mirrored = (half) => [...half.map(([s, h]) => [-s, h]), ...half.slice(0, -1).reverse()];
/** The front arch from left to right; near by every scallop bulges out between its two points. */
function scallops(detail) {
  if (!detail) return mirrored(CUSPS.filter((_, i) => i % 3 === 0));
  const steps = detail === 2 ? 4 : 1,
    L = [];
  CUSPS.forEach((a, i) => {
    const b = CUSPS[i + 1];
    L.push(a);
    if (!b) return;
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]),
      out = [(b[1] - a[1]) / l, (a[0] - b[0]) / l],
      bulge = i === CUSPS.length - 2 ? -0.03 : 0.05 + 0.03 * Math.min(1, l / 0.6);
    for (let k = 1; k < steps; k++) {
      const t = k / steps,
        q = 4 * bulge * t * (1 - t);
      L.push([a[0] + (b[0] - a[0]) * t + out[0] * q, a[1] + (b[1] - a[1]) * t + out[1] * q]);
    }
  });
  return mirrored(L);
}
/** Wall with an arched way through it: the field up to `top`, the sides of the way and its underside down to depth `e`. */
function archway(out, F, line, w, top, d, e, tint, under) {
  const [l, r] = [line[0], line[line.length - 1]];
  for (const [s0, s1] of [
    [-w, l[0]],
    [r[0], w],
  ]) {
    panel(out, 'wall', F, s0, s1, 0, top, d, tint);
    panel(out, 'base', F, s0, s1, FOOT, 0, d, tint);
  }
  for (const [s, k] of [
    [l[0], 1],
    [r[0], -1],
  ]) {
    const h = l[1],
      n = F.s.map((v) => v * k);
    quad(out, 'wall', at(F, s, 0, d), at(F, s, 0, e), at(F, s, h, e), at(F, s, h, d), n, under);
    quad(
      out,
      'base',
      at(F, s, FOOT, d),
      at(F, s, FOOT, e),
      at(F, s, 0, e),
      at(F, s, 0, d),
      n,
      under,
    );
  }
  for (let i = 0; i + 1 < line.length; i++) {
    const [a, b] = [line[i], line[i + 1]];
    quad(
      out,
      'wall',
      at(F, ...a, d),
      at(F, ...b, d),
      at(F, b[0], top, d),
      at(F, a[0], top, d),
      F.n,
      tint,
    );
    const m = -(a[0] + b[0]) / 2;
    quad(
      out,
      'wall',
      at(F, ...a, d),
      at(F, ...b, d),
      at(F, ...b, e),
      at(F, ...a, e),
      [F.s[0] * m, -1.5, 0],
      under,
    );
  }
}
/** The yellow edge of the front arch, with small buds on its outer side. */
function yellowEdge(out, line, detail) {
  const wide = detail === 2 ? 0.075 : 0.09,
    d = 0.05,
    off = line.map((p, i) => {
      const a = line[Math.max(0, i - 1)],
        b = line[Math.min(line.length - 1, i + 1)],
        l = Math.hypot(b[0] - a[0], b[1] - a[1]);
      return [p[0] - ((b[1] - a[1]) / l) * wide, p[1] + ((b[0] - a[0]) / l) * wide];
    });
  for (let i = 0; i + 1 < line.length; i++) {
    const [a, b, c, e] = [line[i], line[i + 1], off[i + 1], off[i]];
    quad(
      out,
      'trim',
      at(FF, ...a, d),
      at(FF, ...b, d),
      at(FF, ...c, d),
      at(FF, ...e, d),
      FF.n,
      yellow,
    );
    if (detail < 2) continue;
    const up = [(c[0] + e[0] - a[0] - b[0]) / 2, (c[1] + e[1] - a[1] - b[1]) / 2, 0];
    quad(
      out,
      'trim',
      at(FF, ...e, -0.01),
      at(FF, ...c, -0.01),
      at(FF, ...c, d),
      at(FF, ...e, d),
      up,
      yellow,
    );
    quad(
      out,
      'trim',
      at(FF, ...a, -0.01),
      at(FF, ...b, -0.01),
      at(FF, ...b, d),
      at(FF, ...a, d),
      neg(up),
      yellow,
    );
    if (i % 4 !== 2) continue;
    const m = [(c[0] + e[0]) / 2, (c[1] + e[1]) / 2],
      l = Math.hypot(up[0], up[1]);
    slab(
      out,
      'trim',
      FF,
      [m[0] + (up[0] / l) * 0.02 - 0.03, m[0] + (up[0] / l) * 0.02 + 0.03],
      [m[1] + (up[1] / l) * 0.02 - 0.03, m[1] + (up[1] / l) * 0.02 + 0.03],
      [-0.01, d],
      yellow,
      'b',
    );
  }
}
/** A flat figure on the front from points around its middle. */
function figure(out, slot, [s, h], ring, d, tint) {
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i],
      b = ring[(i + 1) % ring.length];
    tri(
      out,
      slot,
      at(FF, s, h, d),
      at(FF, s + a[0], h + a[1], d),
      at(FF, s + b[0], h + b[1], d),
      FF.n,
      tint,
    );
  }
}
/** Outline of the dark fields: round with eight lobes, an eight-pointed star, or drawn out along s or h. */
function lobes(w, h, star) {
  const r = Math.min(w, h) / 2,
    ex = w / 2 - r,
    ey = h / 2 - r,
    L = [],
    n = 32;
  for (let i = 0; i < n; i++) {
    const a = (i * 2 * Math.PI) / n,
      t = i % 4,
      q = star ? [1, 0.88, 0.76, 0.88][t] : [1, 0.95, 0.88, 0.95][t],
      c = Math.cos(a) * r * q,
      s = Math.sin(a) * r * q;
    L.push([
      c + (Math.abs(c) < 1e-6 ? 0 : Math.sign(c) * ex),
      s + (Math.abs(s) < 1e-6 ? 0 : Math.sign(s) * ey),
    ]);
    if (Math.abs(c) < 1e-6 && ex)
      L.splice(
        -1,
        1,
        ...(s > 0
          ? [
              [ex, s],
              [-ex, s],
            ]
          : [
              [-ex, s],
              [ex, s],
            ]),
      );
    if (Math.abs(s) < 1e-6 && ey) {
      const p =
        c > 0
          ? [
              [c, -ey],
              [c, ey],
            ]
          : [
              [c, ey],
              [c, -ey],
            ];
      L.splice(-1, 1, ...p);
    }
  }
  return L;
}
/** White plate with a dark field. */
function cartouche(out, [s0, s1], [h0, h1], detail, star = false) {
  if (detail === 2) slab(out, 'trim', FF, [s0, s1], [h0, h1], [-0.01, 0.035], white, 'b');
  else panel(out, 'trim', FF, s0, s1, h0, h1, 0.035, white);
  const c = [(s0 + s1) / 2, (h0 + h1) / 2],
    [w, h] = [(s1 - s0) * 0.84, (h1 - h0) * 0.84];
  if (detail === 2) figure(out, 'wall', c, lobes(w, h, star), 0.068, maroonDeep);
  else
    panel(
      out,
      'wall',
      FF,
      c[0] - w * 0.45,
      c[0] + w * 0.45,
      c[1] - h * 0.45,
      c[1] + h * 0.45,
      0.07,
      maroonDeep,
    );
}
const STROKES = {
  B: [
    [
      [0, 0],
      [0, 1],
      [0.5, 1],
      [0.6, 0.76],
      [0.45, 0.53],
      [0, 0.53],
    ],
    [
      [0.45, 0.53],
      [0.65, 0.27],
      [0.5, 0],
      [0, 0],
    ],
  ],
  R: [
    [
      [0, 0],
      [0, 1],
      [0.6, 1],
      [0.6, 0.5],
      [0, 0.5],
    ],
    [
      [0.25, 0.5],
      [0.65, 0],
    ],
  ],
  A: [
    [
      [0, 0],
      [0.35, 1],
      [0.7, 0],
    ],
    [
      [0.15, 0.35],
      [0.55, 0.35],
    ],
  ],
  N: [
    [
      [0, 0],
      [0, 1],
      [0.6, 0],
      [0.6, 1],
    ],
  ],
  D: [
    [
      [0, 0],
      [0, 1],
      [0.45, 1],
      [0.65, 0.75],
      [0.65, 0.25],
      [0.45, 0],
      [0, 0],
    ],
  ],
  E: [
    [
      [0.55, 1],
      [0, 1],
      [0, 0],
      [0.55, 0],
    ],
    [
      [0, 0.52],
      [0.45, 0.52],
    ],
  ],
  T: [
    [
      [0, 1],
      [0.7, 1],
    ],
    [
      [0.35, 1],
      [0.35, 0],
    ],
  ],
  H: [
    [
      [0, 0],
      [0, 1],
    ],
    [
      [0.6, 0],
      [0.6, 1],
    ],
    [
      [0, 0.52],
      [0.6, 0.52],
    ],
  ],
  G: [
    [
      [0.62, 0.85],
      [0.45, 1],
      [0.15, 1],
      [0, 0.75],
      [0, 0.25],
      [0.15, 0],
      [0.5, 0],
      [0.62, 0.2],
      [0.62, 0.42],
      [0.35, 0.42],
    ],
  ],
};
const WIDTH = { B: 0.65, R: 0.65, A: 0.7, N: 0.6, D: 0.65, E: 0.55, T: 0.7, H: 0.6, G: 0.62 };
/** Block letters made of straight strokes, centered on s. */
function lettering(out, text, s, h, size, d, tint) {
  const gap = 0.28,
    space = 0.75,
    long = [...text].reduce((sum, c) => sum + (c === ' ' ? space : WIDTH[c] + gap), -gap),
    t = 0.05;
  let from = -long / 2;
  for (const c of text) {
    if (c === ' ') {
      from += space;
      continue;
    }
    for (const line of STROKES[c])
      for (let i = 0; i + 1 < line.length; i++) {
        const [a, b] = [line[i], line[i + 1]],
          l = Math.hypot(b[0] - a[0], b[1] - a[1]),
          [ux, uy] = [((b[0] - a[0]) / l) * t, ((b[1] - a[1]) / l) * t],
          p = (x, y) => at(FF, s + (from + x) * size, h + y * size, d);
        quad(
          out,
          'trim',
          p(a[0] - ux - uy, a[1] - uy + ux),
          p(b[0] + ux - uy, b[1] + uy + ux),
          p(b[0] + ux + uy, b[1] + uy - ux),
          p(a[0] - ux + uy, a[1] - uy - ux),
          FF.n,
          tint,
        );
      }
    from += WIDTH[c] + gap;
  }
}
/** Frame around the arch: name, cartouches in the band above, and a column of them down each side. */
function frameBand(out, detail) {
  const [y0, y1] = [6.46, 6.86];
  if (!detail) {
    panel(out, 'trim', FF, -1.33, 1.33, y0, y1, 0.05, white);
    for (const k of [-1, 1])
      for (const [a, b] of [
        [1.43, 1.83],
        [1.93, 3],
        [3.12, 3.5],
      ])
        panel(out, 'trim', FF, Math.min(k * a, k * b), Math.max(k * a, k * b), y0, y1, 0.05, white);
    return;
  }
  if (detail === 2) slab(out, 'trim', FF, [-1.33, 1.33], [y0, y1], [-0.01, 0.035], white, 'b');
  else panel(out, 'trim', FF, -1.33, 1.33, y0, y1, 0.035, white);
  if (detail === 2) lettering(out, 'BRANDRETH GATE', 0, 6.555, 0.205, 0.068, ink);
  else
    for (const [a, b] of [
      [-1.2, 0.2],
      [0.42, 1.2],
    ])
      panel(out, 'trim', FF, a, b, 6.6, 6.7, 0.07, ink);
  const column = [
    [y0, y1, false],
    [5.6, 6.37, false],
    [5.12, 5.52, true],
    [4.1, 5.05, false],
    [3.6, 4.02, true],
    [2.53, 3.52, false],
    [2.03, 2.45, true],
    [1, 1.95, false],
  ];
  for (const k of [-1, 1]) {
    const span = (a, b) => (k > 0 ? [a, b] : [-b, -a]);
    cartouche(out, span(1.43, 1.83), [y0, y1], detail);
    cartouche(out, span(1.93, 3), [y0, y1], detail);
    for (const [a, b, star] of column)
      if (detail === 2 || b - a > 0.6 || a === y0)
        cartouche(out, span(3.12, 3.5), [a, b], detail, star);
    if (detail === 2) {
      slab(out, 'wall', FF, span(3.03, 3.075), [0.6, 6.4], [-0.01, 0.05], maroonDeep, 'b');
      slab(out, 'wall', FF, span(3.57, 3.62), [0.6, 6.95], [-0.01, 0.05], maroonDeep, 'b');
      // Post beside the opening.
      lathe(
        out,
        'trim',
        [k * 2.94, 0.02],
        [
          [0.09, FOOT],
          [0.09, 0.3],
          [0.065, 0.36],
          [0.065, 2.95],
          [0.095, 3.02],
          [0.095, 3.1],
          [0.05, 3.14],
          [0, 3.14],
        ],
        8,
        post,
      );
    } else
      lathe(
        out,
        'trim',
        [k * 2.94, 0.02],
        [
          [0.075, FOOT],
          [0.075, 3.1],
          [0, 3.1],
        ],
        4,
        post,
      );
    // White flower in the corner over the arch.
    const n = detail === 2 ? 20 : 8;
    figure(
      out,
      'trim',
      [k * 2.45, 5.78],
      Array.from({ length: n }, (_, i) => {
        const a = (i * 2 * Math.PI) / n,
          r = i % 2 ? 0.17 : 0.25;
        return [r * Math.cos(a), r * Math.sin(a)];
      }),
      0.05,
      white,
    );
    if (detail === 2)
      figure(
        out,
        'trim',
        [k * 2.45, 5.78],
        Array.from({ length: 12 }, (_, i) => [
          (i % 2 ? 0.09 : 0.15) * Math.cos((i * Math.PI) / 6),
          (i % 2 ? 0.09 : 0.15) * Math.sin((i * Math.PI) / 6),
        ]),
        0.085,
        white,
      );
  }
  if (detail < 2) return;
  slab(out, 'wall', FF, [-3.02, 3.02], [6.35, 6.4], [-0.01, 0.06], maroonDeep, 'b');
  slab(out, 'wall', FF, [-3.02, 3.02], [6.28, 6.31], [-0.01, 0.04], maroonDeep, 'b');
}
/** Cornice: two rows of small brick leaves between mouldings, cut off along the turrets. */
function cornice(out, detail) {
  const P =
    detail === 2
      ? [
          [0, EAVE],
          [0.05, 7.03],
          [0.05, 7.09],
          [0.03, 7.11],
          [0.08, 7.32],
          [0.17, 7.35],
          [0.17, 7.42],
          [0.11, 7.44],
          [0.17, 7.64],
          [0.28, 7.68],
          [0.28, 7.76],
          [0.24, 7.78],
          [0.24, TOP],
        ]
      : detail
        ? [
            [0, EAVE],
            [0.05, 7.05],
            [0.08, 7.32],
            [0.17, 7.38],
            [0.13, 7.46],
            [0.17, 7.64],
            [0.28, 7.7],
            [0.26, TOP],
          ]
        : [
            [0, EAVE],
            [0.27, 7.7],
            [0.27, TOP],
          ];
  for (let i = 0; i + 1 < P.length; i++) {
    const [[d0, h0], [d1, h1]] = [P[i], P[i + 1]];
    quad(
      out,
      'wall',
      at(FF, -HALF - d0, h0, d0),
      at(FF, HALF + d0, h0, d0),
      at(FF, HALF + d1, h1, d1),
      at(FF, -HALF - d1, h1, d1),
      [0, d0 - d1, Math.max(0.01, h1 - h0)],
      mould,
    );
  }
  if (detail < 2) return;
  const n = 46,
    step = (2 * HALF) / n;
  for (const [h, d] of [
    [7.13, 0.03],
    [7.46, 0.11],
  ])
    for (let i = 0; i < n; i++) {
      const s = -HALF + (i + 0.5) * step,
        w = step * 0.42,
        b = d + 0.02,
        top = [d + 0.13, h + 0.19];
      quad(
        out,
        'wall',
        at(FF, s - w, h, b - 0.01),
        at(FF, s, h - 0.02, b + 0.04),
        at(FF, s, top[1], top[0]),
        at(FF, s - w, top[1], top[0] - 0.05),
        [-0.6, -0.2, 1],
        niche,
      );
      quad(
        out,
        'wall',
        at(FF, s + w, h, b - 0.01),
        at(FF, s, h - 0.02, b + 0.04),
        at(FF, s, top[1], top[0]),
        at(FF, s + w, top[1], top[0] - 0.05),
        [0.6, -0.2, 1],
        niche,
      );
      tri(
        out,
        'wall',
        at(FF, s - w, h, b - 0.01),
        at(FF, s + w, h, b - 0.01),
        at(FF, s, h - 0.02, b + 0.04),
        DOWN,
        niche,
      );
    }
}
/** Half octagon turret with a strip of small niches on each face. */
function turret(out, k, detail) {
  const ring = [
      [HALF, 0],
      [4.34, 0.64],
      [5.24, 0.64],
      [5.88, 0],
      [5.88, -0.9],
      [5.24, -1.54],
      [4.34, -1.54],
      [HALF, -0.9],
    ].map(([x, z]) => [k * x, z]),
    top = detail ? 8.36 : TURRET;
  prism(out, 'wall', ring, 0, top, maroon, { top: !detail, topSlot: 'roof', topTint: slab2 });
  prism(out, 'base', ring, FOOT, 0, maroon, { top: false });
  if (!detail) return;
  const c = [k * 4.79, -0.45],
    grow = (f) => ring.map(([x, z]) => [c[0] + (x - c[0]) * f, c[1] + (z - c[1]) * f]);
  // Two courses that stand out under a flat top.
  for (const [f, h0, h1] of [
    [1.05, 8.24, 8.32],
    [1.09, 8.38, TURRET],
  ]) {
    prism(out, 'wall', grow(f), h0, h1, mould, {
      topSlot: h1 === TURRET ? 'roof' : 'wall',
      topTint: h1 === TURRET ? slab2 : mould,
    });
    flat(out, 'wall', grow(f), h0, mould, false);
  }
  const faces = [
    [(HALF + 4.34) / 2, 0.32, -45],
    [4.79, 0.64, 0],
    [(5.24 + 5.88) / 2, 0.32, 45],
    [5.88, -0.45, 90],
  ];
  for (const [x, z, deg] of faces) {
    const F = frame(k * x, z, k * deg);
    if (detail === 1) {
      panel(out, 'wall', F, -0.17, 0.17, 1.2, 8.15, 0.035, niche);
      continue;
    }
    for (const s of [-0.24, 0.24])
      slab(out, 'wall', F, [s - 0.03, s + 0.03], [0.7, 8.2], [-0.01, 0.045], maroonDeep, 'b');
    for (let i = 0; i < 15; i++) {
      const h = 1.13 + i * 0.47;
      slab(out, 'wall', F, [-0.2, 0.2], [h + 0.37, h + 0.42], [-0.01, 0.07], mould, 'b');
      slab(out, 'wall', F, [-0.18, 0.18], [h + 0.3, h + 0.34], [-0.01, 0.045], mould, 'b');
      panel(out, 'wall', F, -0.18, 0.18, h, h + 0.3, 0.02, shade);
      // A small round-topped shell with a rib in the middle.
      const S = [-0.14, -0.07, 0, 0.07, 0.14],
        Y = [0.15, 0.24, 0.27, 0.24, 0.15],
        D = [0.03, 0.05, 0.075, 0.05, 0.03];
      for (let j = 0; j < 4; j++)
        quad(
          out,
          'wall',
          at(F, S[j], h + 0.02, D[j]),
          at(F, S[j + 1], h + 0.02, D[j + 1]),
          at(F, S[j + 1], h + Y[j + 1], D[j + 1]),
          at(F, S[j], h + Y[j], D[j]),
          at({ ...F, o: [0, 0, 0] }, j < 2 ? -0.3 : 0.3, 0, 1),
          j % 2 ? niche : mould,
        );
    }
  }
  if (detail === 2)
    for (const [x, z] of ring.slice(1, 5))
      lathe(
        out,
        'wall',
        [x, z],
        [
          [0.06, FOOT],
          [0.06, 8.24],
        ],
        6,
        mould,
      );
}
function build(out, detail) {
  const front = scallops(detail),
    inner = mirrored(detail ? PLAIN : PLAIN.filter((_, i) => i % 3 === 0));
  archway(out, FF, front, HALF, EAVE, 0, INNER, maroon, maroonDeep);
  archway(out, FF, inner, 2.86, 5.98, INNER, REAR, maroonDeep, maroonDeep);
  archway(out, BB, inner, HALF, TOP, -REAR, -REAR, maroon, maroonDeep);
  yellowEdge(out, front, detail);
  if (detail) {
    figure(
      out,
      'trim',
      [0, 6.13],
      Array.from({ length: 10 }, (_, i) => {
        const a = (i * Math.PI) / 5,
          r = i % 2 ? 0.055 : 0.14;
        return [r * Math.sin(a), r * Math.cos(a)];
      }),
      0.05,
      yellow,
    );
    if (detail === 2)
      slab(out, 'trim', FF, [-0.02, 0.02], [5.96, 6.08], [-0.01, 0.045], yellow, 'b');
  }
  frameBand(out, detail);
  cornice(out, detail);
  const lip = detail ? (detail === 2 ? 0.24 : 0.26) : 0.27;
  flat(
    out,
    'roof',
    [
      [-HALF - lip, lip],
      [HALF + lip, lip],
      [HALF, 0],
      [HALF, REAR],
      [-HALF, REAR],
      [-HALF, 0],
    ],
    TOP,
    slab2,
  );
  for (const k of [-1, 1]) {
    turret(out, k, detail);
    const S = frame(0, 0, k * 90);
    // Low part behind the turret, and the wall of the middle over it.
    const x = 5.7,
      at2 = (z0, z1) => (k > 0 ? [-z1, -z0] : [z0, z1]);
    panel(out, 'wall', S, ...at2(REAR, -1), 0, LOW, x, maroon);
    panel(out, 'base', S, ...at2(REAR, -1), FOOT, 0, x, maroon);
    panel(out, 'wall', S, ...at2(REAR, -0.9), LOW, TOP, HALF, maroon);
    const b = k > 0 ? [-x, -HALF] : [HALF, x];
    panel(out, 'wall', BB, ...b, 0, LOW, -REAR, maroon);
    panel(out, 'base', BB, ...b, FOOT, 0, -REAR, maroon);
    flat(
      out,
      'roof',
      [
        [k * HALF, REAR],
        [k * x, REAR],
        [k * x, -1],
        [k * HALF, -1],
      ],
      LOW,
      slab2,
    );
  }
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildMaster = (out) => build(out, 2);
