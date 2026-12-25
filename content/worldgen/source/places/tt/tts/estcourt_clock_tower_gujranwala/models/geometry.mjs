/**
 * Estcourt Clock Tower (Ghanta Ghar), Gujranwala: a slender eight-sided tower of red brick in six storeys with dark
 * ledges between them. Every side carries a pointed blind arch under a moulded hood in the four lower storeys, with a
 * brick grille, slots, a lattice or a small tablet above it; then come a storey with four open windows, a storey with
 * four clock dials and four brick rings, and a plastered spire with eight curled leaves and a ball.
 *
 * Model axes: +Z the side with the door (west), +X the south side, y 0 the street. Shape and heights are solved from
 * four open photographs; the scale comes from the brick courses and the outline of OSM way 1510260999.
 */
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';

export const surfaces = {
  wall: { graph: 'brick', slot: 'wall', roughness: 0.92, metallic: 0 },
  roof: { graph: 'concrete_plain', slot: 'roof', roughness: 0.92, metallic: 0 },
  trim: { graph: 'concrete_plain', slot: 'trim', roughness: 0.9, metallic: 0 },
  dial: {
    localRef: 'palette:#ffffff',
    name: 'Clock glass, dark openings and window frames',
    slot: 'window',
    roughness: 0.6,
    metallic: 0,
  },
  door: { graph: 'wood_vertical', slot: 'door', roughness: 0.9, metallic: 0 },
  base: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.93, metallic: 0 },
};

const brick = rgb('cb866c'),
  brickIn = rgb('c27e66'),
  brickLow = rgb('b57862'),
  hoodTint = rgb('b98570'),
  dark = rgb('6e625b'),
  ledge = rgb('80716a'),
  line = rgb('e3d8c9'),
  plaster = rgb('b5a48e'),
  plaster2 = rgb('a39079'),
  band = rgb('c3b49c'),
  leaf = rgb('8f7f6d'),
  weathered = rgb('8d7d72'),
  cement = rgb('aeaaa2'),
  wood = rgb('8a705d'),
  hole = rgb('1f1c1b'),
  pale = rgb('dfe0d6'),
  black = rgb('26292e'),
  frameTint = rgb('a89a8c');

const T8 = Math.tan(Math.PI / 8),
  C8 = Math.cos(Math.PI / 8);
/** Street, tops of the six ledges, and the distance of the brick from the axis (to the corners) under each ledge. */
const FOOT = -1.5,
  LEDGE = [4.86, 8.91, 13.41, 17.46, 20.23, 21.9],
  R = [2.03, 1.995, 1.985, 1.935, 1.92, 1.87];
/** Side numbers, 45 degrees each from the door side: the dials look to the odd sides. */
const DOOR = 0,
  SOUTH = 2,
  SOUTHEAST = 3,
  NORTHEAST = 5;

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
const flatTo = (r) => r * C8;
/** Two arcs that meet in a point: the line of the arches here. */
function gothic(half, spring, rise, n) {
  const r = (half * half + rise * rise) / (2 * half),
    a = Math.asin(Math.min(1, rise / r)),
    m = n / 2,
    left = Array.from({ length: m + 1 }, (_, i) => [
      -half + r - r * Math.cos((a * i) / m),
      spring + r * Math.sin((a * i) / m),
    ]);
  left[m] = [0, spring + rise];
  return [
    ...left,
    ...left
      .slice(0, -1)
      .reverse()
      .map(([s, h]) => [-s, h]),
  ];
}
/** Wall field with one pointed opening: field, reveals and back. */
function pointedField(
  out,
  slot,
  F,
  w,
  [h0, h1],
  d,
  tint,
  { half, sill, spring, rise, n, depth, back },
) {
  const L = gothic(half, spring, rise, n),
    e = d - depth;
  panel(out, slot, F, -w, -half, h0, h1, d, tint);
  panel(out, slot, F, half, w, h0, h1, d, tint);
  if (sill > h0) panel(out, slot, F, -half, half, h0, sill, d, tint);
  for (let i = 0; i + 1 < L.length; i++) {
    const [a, b] = [L[i], L[i + 1]];
    quad(
      out,
      slot,
      at(F, ...a, d),
      at(F, ...b, d),
      at(F, b[0], h1, d),
      at(F, a[0], h1, d),
      F.n,
      tint,
    );
    const m = -(a[0] + b[0]) / 2;
    quad(
      out,
      slot,
      at(F, ...a, d),
      at(F, ...b, d),
      at(F, ...b, e),
      at(F, ...a, e),
      [F.s[0] * m, -0.6 * half, F.s[2] * m],
      tint,
    );
    if (back)
      quad(
        out,
        back[0],
        at(F, a[0], sill, e),
        at(F, b[0], sill, e),
        at(F, ...b, e),
        at(F, ...a, e),
        F.n,
        back[1],
      );
  }
  quad(
    out,
    slot,
    at(F, -half, sill, d),
    at(F, -half, sill, e),
    at(F, -half, spring, e),
    at(F, -half, spring, d),
    F.s,
    tint,
  );
  quad(
    out,
    slot,
    at(F, half, sill, d),
    at(F, half, sill, e),
    at(F, half, spring, e),
    at(F, half, spring, d),
    neg(F.s),
    tint,
  );
  quad(
    out,
    slot,
    at(F, -half, sill, d),
    at(F, half, sill, d),
    at(F, half, sill, e),
    at(F, -half, sill, e),
    UP,
    tint,
  );
}
/** Band between two arch lines, from `d0` out to `d1`; legs run down to `foot`, or the ends are closed at the springing. `sides` names the edges that can be seen. */
function pointedBand(
  out,
  slot,
  F,
  [half, rise],
  [half2, rise2],
  spring,
  foot,
  n,
  [d0, d1],
  tint,
  sides = 'both',
) {
  const legs = foot === null ? [] : [foot],
    close = (h, line) => [...legs.map((y) => [-h, y]), ...line, ...legs.map((y) => [h, y])],
    A = close(half, gothic(half, spring, rise, n)),
    B = close(half2, gothic(half2, spring, rise2, n));
  for (let i = 0; i + 1 < A.length; i++) {
    const [a, b, c, e] = [A[i], A[i + 1], B[i + 1], B[i]],
      m = (c[0] + e[0]) / 2,
      up = Math.abs(c[1] - e[1]) > 0 && Math.abs(c[0] - e[0]) < 1e-9 ? 0 : 0.6 * half;
    quad(out, slot, at(F, ...a, d1), at(F, ...b, d1), at(F, ...c, d1), at(F, ...e, d1), F.n, tint);
    if (sides !== 'inner')
      quad(
        out,
        slot,
        at(F, ...e, d0),
        at(F, ...c, d0),
        at(F, ...c, d1),
        at(F, ...e, d1),
        [F.s[0] * m, up, F.s[2] * m],
        tint,
      );
    if (sides !== 'outer')
      quad(
        out,
        slot,
        at(F, ...a, d0),
        at(F, ...b, d0),
        at(F, ...b, d1),
        at(F, ...a, d1),
        [F.s[0] * -m, -up, F.s[2] * -m],
        tint,
      );
  }
  if (sides === 'both')
    for (const [a, b] of [
      [A[0], B[0]],
      [A[A.length - 1], B[B.length - 1]],
    ])
      quad(
        out,
        slot,
        at(F, ...a, d0),
        at(F, ...b, d0),
        at(F, ...b, d1),
        at(F, ...a, d1),
        DOWN,
        tint,
      );
}
/** A flat round plate on a wall. */
function plate(out, slot, F, [s, h], r, d0, d1, n, tint) {
  const p = (i, d) =>
    at(F, s + r * Math.cos((i * 2 * Math.PI) / n), h + r * Math.sin((i * 2 * Math.PI) / n), d);
  for (let i = 0; i < n; i++) {
    tri(out, slot, at(F, s, h, d1), p(i, d1), p(i + 1, d1), F.n, tint);
    if (d1 - d0 < 0.02) continue;
    const m = ((i + 0.5) * 2 * Math.PI) / n;
    quad(
      out,
      slot,
      p(i, d0),
      p(i + 1, d0),
      p(i + 1, d1),
      p(i, d1),
      F.s.map((v, k) => v * Math.cos(m) + (k === 1 ? Math.sin(m) : 0)),
      tint,
    );
  }
}
/** A round ring that stands out of the wall. */
function ring(out, slot, F, [s, h], r0, r1, d0, d1, n, tint) {
  const p = (i, r, d) =>
    at(F, s + r * Math.cos((i * 2 * Math.PI) / n), h + r * Math.sin((i * 2 * Math.PI) / n), d);
  for (let i = 0; i < n; i++) {
    const m = ((i + 0.5) * 2 * Math.PI) / n,
      away = F.s.map((v, k) => v * Math.cos(m) + (k === 1 ? Math.sin(m) : 0));
    quad(out, slot, p(i, r0, d1), p(i + 1, r0, d1), p(i + 1, r1, d1), p(i, r1, d1), F.n, tint);
    quad(out, slot, p(i, r1, d0), p(i + 1, r1, d0), p(i + 1, r1, d1), p(i, r1, d1), away, tint);
    quad(
      out,
      slot,
      p(i, r0, d0),
      p(i + 1, r0, d0),
      p(i + 1, r0, d1),
      p(i, r0, d1),
      neg(away),
      tint,
    );
  }
}
/** The four clocks: a dark rim, a pale dial with twelve dark marks, and a pale star in the dark middle, as the broken glass shows. */
function clock(out, F, d, detail) {
  const c = [0, 20.93],
    n = [10, 14, 28][detail];
  plate(out, 'dial', F, c, 0.63, d - 0.02, d + 0.07, n, black);
  plate(out, 'dial', F, c, 0.57, d + 0.1, d + 0.1, n, pale);
  if (!detail) return;
  plate(out, 'dial', F, c, 0.36, d + 0.13, d + 0.13, detail === 2 ? 20 : 10, black);
  const star = (i) => {
    const a = (i * Math.PI) / 5,
      r = i % 2 ? 0.13 : 0.33;
    return at(F, c[0] + r * Math.sin(a), c[1] + r * Math.cos(a), d + 0.16);
  };
  for (let i = 0; i < 10; i++)
    tri(out, 'dial', at(F, ...c, d + 0.16), star(i), star(i + 1), F.n, pale);
  if (detail < 2) return;
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6,
      u = [Math.sin(a), Math.cos(a)],
      v = [u[1], -u[0]],
      p = (r, w) => at(F, c[0] + u[0] * r + v[0] * w, c[1] + u[1] * r + v[1] * w, d + 0.13),
      w = i % 3 ? 0.024 : 0.04;
    quad(out, 'dial', p(0.4, -w), p(0.4, w), p(0.53, w), p(0.53, -w), F.n, black);
  }
}
/** Ledge around the tower over [corner radius, height] pairs. */
const around = (out, slot, profile, tint, cap = false) =>
  lathe(out, slot, [0, 0], profile, 8, tint, { cap });
function ledges(out, detail) {
  LEDGE.forEach((h, i) => {
    const a = R[i],
      b = R[i + 1] ?? 1.76;
    if (i === 0) {
      around(
        out,
        'trim',
        detail
          ? [
              [a, h - 0.3],
              [a + 0.05, h - 0.27],
              [a + 0.05, h - 0.18],
              [a + 0.12, h - 0.13],
              [a + 0.12, h - 0.02],
              [b, h + 0.04],
            ]
          : [
              [a, h - 0.28],
              [a + 0.12, h - 0.13],
              [a + 0.12, h - 0.02],
              [b, h + 0.04],
            ],
        ledge,
      );
      if (detail === 2)
        for (let k = 0; k < 8; k++) {
          const F = frame(0, 0, k * 45),
            d = flatTo(a);
          for (let j = -3; j <= 3; j++)
            slab(
              out,
              'trim',
              F,
              [j * 0.215 - 0.05, j * 0.215 + 0.05],
              [h - 0.38, h - 0.27],
              [d - 0.01, d + 0.055],
              weathered,
              'bt',
            );
        }
    } else if (i < 3)
      around(
        out,
        'trim',
        [
          [a, h - 0.11],
          [a + 0.08, h - 0.07],
          [a + 0.08, h],
          [b, h + 0.03],
        ],
        dark,
      );
    else
      around(
        out,
        'trim',
        detail
          ? [
              [a, h - 0.34],
              [a + 0.05, h - 0.3],
              [a + 0.08, h - 0.16],
              [a + 0.2, h - 0.05],
              [a + 0.22, h],
              [b, h + 0.06],
            ]
          : [
              [a, h - 0.32],
              [a + 0.21, h - 0.03],
              [b, h + 0.06],
            ],
        i === 5 ? weathered : dark,
      );
  });
}
/** A blind arch: two steps back into the brick, a moulded hood over it and small blocks under the ends of the hood. */
function blindArch(
  out,
  F,
  stage,
  [h0, h1],
  foot,
  apex,
  detail,
  { pale: paleLine = false, window: win = null, tint = brick } = {},
) {
  const d = flatTo(R[stage]),
    w = d * T8,
    rise = 0.86,
    spring = apex - rise,
    n = detail === 2 ? 10 : 4;
  if (!detail) {
    panel(out, 'wall', F, -w, w, h0, h1, d, tint);
    return;
  }
  const o = {
    half: 0.5,
    sill: foot,
    spring,
    rise: rise - 0.17,
    n,
    depth: detail === 2 ? 0.13 : 0.08,
    back: ['wall', brickIn],
  };
  pointedField(out, 'wall', F, w, [h0, h1], d, tint, o);
  pointedBand(
    out,
    'trim',
    F,
    [0.57, rise - 0.1],
    [0.69, rise],
    spring,
    null,
    n,
    [d - 0.01, d + 0.08],
    hoodTint,
    detail === 2 ? 'both' : 'outer',
  );
  if (detail < 2) {
    if (win) pane(out, 'dial', F, 0.2, win, d - 0.045, 2, hole);
    return;
  }
  pointedBand(
    out,
    'wall',
    F,
    [0.37, rise - 0.33],
    [0.52, rise - 0.15],
    spring,
    foot,
    n,
    [d - 0.14, d - 0.065],
    brickIn,
    'inner',
  );
  slab(
    out,
    'wall',
    F,
    [-0.52, 0.52],
    [foot - 0.02, foot + 0.05],
    [d - 0.14, d - 0.065],
    brickIn,
    'bu',
  );
  for (const s of [-0.63, 0.63])
    slab(
      out,
      'trim',
      F,
      [s - 0.065, s + 0.065],
      [spring - 0.1, spring + 0.02],
      [d - 0.01, d + 0.1],
      weathered,
      'b',
    );
  if (paleLine) {
    pointedBand(
      out,
      'trim',
      F,
      [0.335, rise - 0.37],
      [0.375, rise - 0.325],
      spring,
      foot + 0.05,
      n,
      [d - 0.14, d - 0.03],
      line,
    );
    slab(
      out,
      'trim',
      F,
      [-0.375, 0.375],
      [foot + 0.05, foot + 0.09],
      [d - 0.14, d - 0.03],
      line,
      'bu',
    );
  }
  if (win) {
    pane(out, 'trim', F, 0.25, [win[0] - 0.05, win[1] + 0.06], d - 0.1, 6, weathered);
    pane(out, 'dial', F, 0.2, win, d - 0.06, 6, hole);
    panel(out, 'trim', F, -0.2, 0.2, win[1] - 0.37, win[1] - 0.31, d - 0.025, frameTint);
  }
}
/** A narrow window with a pointed head, from sill to peak. */
function pane(out, slot, F, half, [sill, peak], d, n, tint) {
  const rise = half * 1.5,
    L = gothic(half, peak - rise, rise, n);
  for (let i = 0; i + 1 < L.length; i++)
    quad(
      out,
      slot,
      at(F, L[i][0], sill, d),
      at(F, L[i + 1][0], sill, d),
      at(F, ...L[i + 1], d),
      at(F, ...L[i], d),
      F.n,
      tint,
    );
}
/** Small openings and tablets over the arches. */
function grille(out, F, d, h) {
  slab(out, 'wall', F, [-0.3, 0.3], [h - 0.27, h + 0.27], [d - 0.01, d + 0.03], brickLow, 'b');
  for (let i = 0; i < 5; i++)
    for (let j = 0; j < 4; j++) {
      const s = -0.22 + i * 0.11,
        y = h - 0.195 + j * 0.13;
      if (i && i < 4 && (j === 1 || j === 2)) {
        if (j === 1) panel(out, 'dial', F, s - 0.026, s + 0.026, h - 0.1, h + 0.1, d + 0.06, hole);
      } else plate(out, 'dial', F, [s, y], 0.036, d, d + 0.06, 6, hole);
    }
}
function slots(out, F, d, h) {
  for (let i = 0; i < 4; i++) {
    const s = -0.225 + i * 0.15,
      p = (a, b) => at(F, s + a, h + b, d + 0.03);
    tri(out, 'dial', p(-0.045, 0.02), p(0.045, 0.02), p(0, 0.19), F.n, hole);
    quad(
      out,
      'dial',
      p(-0.045, 0.02),
      p(0.045, 0.02),
      p(0.028, -0.19),
      p(-0.028, -0.19),
      F.n,
      hole,
    );
  }
  slab(out, 'trim', F, [-0.33, 0.33], [h + 0.2, h + 0.23], [d - 0.01, d + 0.035], weathered, 'b');
}
function lattice(out, F, d, h) {
  panel(out, 'dial', F, -0.31, 0.31, h - 0.26, h + 0.26, d + 0.03, hole);
  const bar = (a, b) => {
    const u = [b[0] - a[0], b[1] - a[1]],
      l = Math.hypot(...u),
      v = [(-u[1] / l) * 0.014, (u[0] / l) * 0.014];
    quad(
      out,
      'wall',
      at(F, a[0] - v[0], a[1] - v[1], d + 0.06),
      at(F, b[0] - v[0], b[1] - v[1], d + 0.06),
      at(F, b[0] + v[0], b[1] + v[1], d + 0.06),
      at(F, a[0] + v[0], a[1] + v[1], d + 0.06),
      F.n,
      brick,
    );
  };
  const S = 0.31,
    H = 0.26;
  for (let k = -4; k <= 4; k++)
    for (const m of [1, -1]) {
      // Slanting brick edges through the field, cut at its rim.
      const c = k * 0.125,
        ends = [];
      for (const s of [-S, S]) if (Math.abs(m * (s - c)) <= H) ends.push([s, h + m * (s - c)]);
      for (const y of [-H, H]) if (Math.abs(m * y + c) < S) ends.push([m * y + c, h + y]);
      if (ends.length >= 2) bar(ends[0], ends[1]);
    }
  for (const y of [-0.13, 0, 0.13])
    panel(out, 'wall', F, -S, S, h + y - 0.012, h + y + 0.012, d + 0.09, brick);
}
function tablet(out, F, d, h) {
  slab(out, 'trim', F, [-0.28, 0.28], [h - 0.15, h + 0.15], [d - 0.01, d + 0.03], hoodTint, 'b');
  slab(out, 'trim', F, [-0.18, 0.18], [h - 0.09, h + 0.09], [d - 0.01, d + 0.065], line, 'b');
}
/** Storey with the four open windows between four blind arches. */
function belfry(out, F, k, detail) {
  const d = flatTo(R[4]),
    w = d * T8,
    [h0, h1] = [LEDGE[3], LEDGE[4]],
    n = detail === 2 ? 10 : 4,
    open = k % 2 === 1;
  if (!detail) {
    panel(out, 'wall', F, -w, w, h0, h1, d, brick);
    if (open) panel(out, 'dial', F, -0.21, 0.21, 17.7, 18.85, d + 0.06, hole);
    return;
  }
  const o = open
    ? { half: 0.25, sill: 17.64, spring: 18.5, rise: 0.43, n, depth: 0.16, back: ['dial', hole] }
    : {
        half: 0.31,
        sill: 17.75,
        spring: 18.55,
        rise: 0.5,
        n,
        depth: 0.09,
        back: ['wall', brickIn],
      };
  pointedField(out, 'wall', F, w, [h0, h1], d, brick, o);
  pointedBand(
    out,
    'trim',
    F,
    [0.47, 0.66],
    [0.56, 0.78],
    18.62,
    null,
    n,
    [d - 0.01, d + 0.07],
    hoodTint,
    detail === 2 ? 'both' : 'outer',
  );
  if (detail < 2) return;
  pointedBand(
    out,
    'trim',
    F,
    [0.41, 0.52],
    [0.445, 0.57],
    18.55,
    null,
    n,
    [d - 0.01, d + 0.04],
    line,
  );
  // Pieces of a curved moulding over the arch, corner blocks and pale strips beside it.
  for (const s of [-1, 1]) {
    slab(
      out,
      'trim',
      F,
      s < 0 ? [-0.3, -0.03] : [0.03, 0.3],
      [19.47, 19.53],
      [d - 0.01, d + 0.09],
      weathered,
      'b',
    );
    slab(
      out,
      'trim',
      F,
      s < 0 ? [-0.71, -0.55] : [0.55, 0.71],
      [18.53, 18.64],
      [d - 0.01, d + 0.1],
      weathered,
      'b',
    );
    slab(
      out,
      'trim',
      F,
      s < 0 ? [-0.56, -0.49] : [0.49, 0.56],
      [17.8, 18.3],
      [d - 0.01, d + 0.035],
      line,
      'b',
    );
  }
  if (!open) return;
  const e = d - 0.16;
  for (const s of [-0.225, 0.225])
    slab(out, 'dial', F, [s - 0.027, s + 0.027], [17.64, 18.5], [e, e + 0.1], frameTint, 'bu');
  slab(out, 'dial', F, [-0.2, 0.2], [18.46, 18.54], [e, e + 0.1], frameTint, 'blr');
  slab(out, 'dial', F, [-0.2, 0.2], [17.64, 17.69], [e, e + 0.1], frameTint, 'blru');
}
/** Foot of the walls around one side; the door opening leaves a gap. */
function plinth(out, k, gap, detail) {
  const F = frame(0, 0, k * 45),
    line2 = detail
      ? [
          [1.98, FOOT],
          [1.98, 0.5],
          [2.06, 0.53],
          [2.06, 0.64],
          [flatTo(R[0]), 0.73],
        ]
      : [
          [2, FOOT],
          [2, 0.62],
          [flatTo(R[0]), 0.73],
        ];
  for (let i = 0; i + 1 < line2.length; i++) {
    const [a, b] = [line2[i], line2[i + 1]],
      slot = i ? 'trim' : 'base',
      face = (s0, s1, t0, t1) =>
        quad(
          out,
          slot,
          at(F, s0, a[1], a[0]),
          at(F, s1, a[1], a[0]),
          at(F, t1, b[1], b[0]),
          at(F, t0, b[1], b[0]),
          F.n.map((v, q) => (q === 1 ? a[0] - b[0] : v * Math.max(0.01, b[1] - a[1]))),
          i ? weathered : cement,
        );
    if (gap) {
      face(-a[0] * T8, -gap, -b[0] * T8, -gap);
      face(gap, a[0] * T8, gap, b[0] * T8);
    } else face(-a[0] * T8, a[0] * T8, -b[0] * T8, b[0] * T8);
  }
}
/** The door: two old leaves under a flat brick arch, set back in the wall. */
function door(out, F, detail) {
  const d = flatTo(R[0]),
    e = d - 0.12,
    half = 0.5,
    top = 1.47;
  if (detail < 2) {
    slab(out, 'door', F, [-half, half], [0, top], [d - 0.1, detail ? d + 0.14 : 2.03], wood, 'bu');
    return;
  }
  for (const s of [-1, 1]) {
    slab(
      out,
      'trim',
      F,
      s < 0 ? [-half - 0.13, -half] : [half, half + 0.13],
      [FOOT, top],
      [e, 2.07],
      weathered,
      'bu',
    );
    slab(
      out,
      'door',
      F,
      s < 0 ? [-half, -0.015] : [0.015, half],
      [0, top],
      [e - 0.02, e + 0.03],
      wood,
      'btu',
    );
    for (const [h0, h1] of [
      [0.14, 0.42],
      [0.6, 0.98],
      [1.08, 1.36],
    ])
      slab(
        out,
        'door',
        F,
        s < 0 ? [-half + 0.08, -0.09] : [0.09, half - 0.08],
        [h0, h1],
        [e, e + 0.065],
        wood,
        'b',
      );
  }
  panel(out, 'dial', F, -0.02, 0.02, 0, top, e, hole);
  quad(
    out,
    'trim',
    at(F, -half, top, d),
    at(F, half, top, d),
    at(F, half, top, e),
    at(F, -half, top, e),
    DOWN,
    weathered,
  );
  slab(out, 'base', F, [-half, half], [FOOT, 0.02], [e, 2.07], cement, 'blru');
  slab(
    out,
    'trim',
    F,
    [-half - 0.13, half + 0.13],
    [top, top + 0.09],
    [d - 0.02, 2.07],
    weathered,
    'b',
  );
  // Segment arch over the lintel.
  const L = arch(half + 0.08, 1.56, 0.17, 6);
  for (let i = 0; i + 1 < L.length; i++) {
    const [a, b] = [L[i], L[i + 1]],
      up = (p) => [p[0] * 1.12, p[1] + 0.12];
    quad(
      out,
      'dial',
      at(F, a[0], 1.56, d + 0.03),
      at(F, b[0], 1.56, d + 0.03),
      at(F, ...b, d + 0.03),
      at(F, ...a, d + 0.03),
      F.n,
      hole,
    );
    quad(
      out,
      'trim',
      at(F, ...a, d + 0.06),
      at(F, ...b, d + 0.06),
      at(F, ...up(b), d + 0.06),
      at(F, ...up(a), d + 0.06),
      F.n,
      hoodTint,
    );
    quad(
      out,
      'trim',
      at(F, ...up(a), d + 0.06),
      at(F, ...up(b), d + 0.06),
      at(F, ...up(b), d - 0.01),
      at(F, ...up(a), d - 0.01),
      [F.n[0] * 0.1, 1, F.n[2] * 0.1],
      hoodTint,
    );
    quad(
      out,
      'trim',
      at(F, ...a, d + 0.06),
      at(F, ...b, d + 0.06),
      at(F, ...b, d - 0.01),
      at(F, ...a, d - 0.01),
      DOWN,
      hoodTint,
    );
  }
}
/** The sloping cement block with the name plate at the foot of the northeast side. */
function namePlate(out, F, detail) {
  const d = flatTo(R[0]),
    s = [-0.62, 0.62],
    P = [
      [d - 0.05, FOOT],
      [d + 0.95, FOOT],
      [d + 0.95, 0.28],
      [d + 0.42, 1.36],
      [d - 0.05, 1.36],
    ],
    p = (x, i) => at(F, x, P[i][1], P[i][0]);
  for (const [i, look3] of [
    [1, F.n],
    [2, [F.n[0], 0.5, F.n[2]]],
    [3, UP],
  ])
    quad(
      out,
      i === 1 ? 'base' : 'trim',
      p(s[0], i),
      p(s[1], i),
      p(s[1], i + 1),
      p(s[0], i + 1),
      look3,
      cement,
    );
  for (const k of [0, 1])
    for (const [a, b, c] of [
      [0, 1, 2],
      [0, 2, 3],
      [0, 3, 4],
    ])
      tri(
        out,
        'trim',
        p(s[k], a),
        p(s[k], b),
        p(s[k], c),
        F.s.map((v) => (k ? v : -v)),
        cement,
      );
  if (detail < 2) return;
  const on = (x, t, off) => at(F, x, 0.28 + 1.08 * t + 0.44 * off, d + 0.95 - 0.53 * t + 0.9 * off),
    nn = [F.n[0], 0.5, F.n[2]];
  quad(
    out,
    'trim',
    on(-0.46, 0.18, 0.03),
    on(0.46, 0.18, 0.03),
    on(0.46, 0.88, 0.03),
    on(-0.46, 0.88, 0.03),
    nn,
    line,
  );
  quad(
    out,
    'trim',
    on(-0.41, 0.23, 0.06),
    on(0.41, 0.23, 0.06),
    on(0.41, 0.83, 0.06),
    on(-0.41, 0.83, 0.06),
    nn,
    weathered,
  );
}
function spire(out, detail) {
  around(
    out,
    'roof',
    [
      [1.76, 21.94],
      [1.76, 22.18],
      [1.79, 22.22],
      [1.79, 22.44],
    ].filter((_, i) => detail || i % 3 === 0),
    band,
  );
  around(
    out,
    'roof',
    detail
      ? [
          [1.79, 22.44],
          [1.75, 22.5],
          [1.75, 22.72],
          [1.68, 23.09],
          [1.53, 23.49],
          [1.34, 23.8],
          [1.1, 24.09],
          [0.91, 24.48],
          [0.5, 25.28],
        ]
      : [
          [1.79, 22.44],
          [1.72, 22.9],
          [1.53, 23.49],
          [1.1, 24.09],
          [0.5, 25.28],
        ],
    plaster,
  );
  around(
    out,
    'roof',
    detail
      ? [
          [0.5, 25.28],
          [0.58, 25.33],
          [0.58, 25.4],
          [0.49, 25.44],
          [0.47, 25.55],
          [0.36, 25.7],
          [0.24, 25.8],
          [0.21, 25.98],
        ]
      : [
          [0.5, 25.28],
          [0.5, 25.45],
          [0.21, 25.9],
        ],
    plaster2,
  );
  lathe(
    out,
    'roof',
    [0, 0],
    detail
      ? [
          [0.21, 25.98],
          [0.27, 26.1],
          [0.29, 26.26],
          [0.26, 26.42],
          [0.16, 26.56],
          [0, 26.63],
        ]
      : [
          [0.21, 25.9],
          [0.29, 26.28],
          [0, 26.63],
        ],
    detail === 2 ? 12 : 8,
    plaster2,
  );
  if (!detail) return;
  for (let k = 0; k < 8; k++) {
    const C = frame(0, 0, k * 45 + 22.5),
      r = [
        [1.75, 22.72],
        [1.68, 23.09],
        [1.53, 23.49],
        [1.36, 23.77],
      ],
      wide = [0.62, 0.52, 0.32, 0.12];
    // A pointed leaf folded around each corner, with its tip curled outward.
    if (detail === 2)
      for (const s of [-1, 1])
        for (let i = 0; i + 1 < r.length; i++) {
          const p = (j, t, off = 0.045) =>
              at(
                C,
                s * t * Math.cos(22.5 * DEG),
                r[j][1],
                r[j][0] + off - t * Math.sin(22.5 * DEG),
              ),
            away = C.n.map((v, q) => v + C.s[q] * s * 0.41 + (q === 1 ? 0.3 : 0));
          quad(
            out,
            'roof',
            p(i, 0),
            p(i, wide[i]),
            p(i + 1, wide[i + 1]),
            p(i + 1, 0),
            away,
            plaster2,
          );
          quad(
            out,
            'roof',
            p(i, wide[i]),
            p(i, wide[i], -0.03),
            p(i + 1, wide[i + 1], -0.03),
            p(i + 1, wide[i + 1]),
            C.s.map((v) => v * s),
            plaster2,
          );
        }
    slab(out, 'roof', C, [-0.13, 0.13], [23.68, 23.88], [1.2, 1.47], leaf, 'b');
    if (detail === 2) slab(out, 'roof', C, [-0.09, 0.09], [23.88, 23.97], [1.3, 1.53], leaf, 'b');
  }
  for (let k = 1; k < 8; k += 2)
    plate(
      out,
      'dial',
      frame(0, 0, k * 45),
      [0.16, 22.31],
      0.16,
      1.6,
      1.79 * C8 + 0.03,
      detail === 2 ? 12 : 6,
      hole,
    );
}
function build(out, detail) {
  const feet = [2.05, 5.32, 9.4, 13.84],
    apex = [3.38, 7.62, 11.79, 16.17];
  for (let k = 0; k < 8; k++) {
    const F = frame(0, 0, k * 45),
      gap = k === DOOR && detail === 2 ? 0.6 : 0;
    plinth(out, k, gap, detail);
    if (gap) {
      const d = flatTo(R[0]),
        w = d * T8;
      panel(out, 'wall', F, -w, -gap, 0.73, 1.47, d, brickLow);
      panel(out, 'wall', F, gap, w, 0.73, 1.47, d, brickLow);
      blindArch(out, F, 0, [1.47, LEDGE[0]], feet[0], apex[0], detail, { tint: brickLow });
    } else blindArch(out, F, 0, [0.73, LEDGE[0]], feet[0], apex[0], detail, { tint: brickLow });
    if (k === DOOR) door(out, F, detail);
    if (k === NORTHEAST) namePlate(out, F, detail);
    blindArch(out, F, 1, [LEDGE[0], LEDGE[1]], feet[1], apex[1], detail);
    blindArch(
      out,
      F,
      2,
      [LEDGE[1], LEDGE[2]],
      feet[2],
      apex[2],
      detail,
      k === SOUTH ? { window: [10.1, 11.25] } : {},
    );
    blindArch(
      out,
      F,
      3,
      [LEDGE[2], LEDGE[3]],
      feet[3],
      apex[3],
      detail,
      k === SOUTHEAST ? { window: [14.35, 15.6], pale: true } : { pale: true },
    );
    belfry(out, F, k, detail);
    const d5 = flatTo(R[5]);
    panel(out, 'wall', F, -d5 * T8, d5 * T8, LEDGE[4], LEDGE[5], d5, brick);
    if (k % 2) clock(out, F, d5, detail);
    else if (detail) {
      ring(
        out,
        'trim',
        F,
        [0, 20.93],
        0.55,
        0.6,
        d5 - 0.01,
        d5 + 0.04,
        detail === 2 ? 24 : 10,
        line,
      );
      if (detail === 2) plate(out, 'trim', F, [0, 20.93], 0.06, d5 - 0.01, d5 + 0.04, 6, line);
    }
    const [d0, d1, d2, d3] = [0, 1, 2, 3].map((i) => flatTo(R[i]));
    if (detail === 2) {
      grille(out, F, d0, 4.0);
      slots(out, F, d1, 8.17);
      lattice(out, F, d2, 12.57);
      tablet(out, F, d3, 16.74);
    } else if (detail) {
      panel(out, 'dial', F, -0.25, 0.25, 3.8, 4.2, d0 + 0.03, hole);
      for (let i = 0; i < 4; i++)
        panel(out, 'dial', F, -0.26 + i * 0.15, -0.19 + i * 0.15, 7.98, 8.36, d1 + 0.03, hole);
      panel(out, 'dial', F, -0.31, 0.31, 12.31, 12.83, d2 + 0.03, hole);
      panel(out, 'trim', F, -0.18, 0.18, 16.65, 16.83, d3 + 0.03, line);
    }
  }
  ledges(out, detail);
  spire(out, detail);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildMaster = (out) => build(out, 2);
