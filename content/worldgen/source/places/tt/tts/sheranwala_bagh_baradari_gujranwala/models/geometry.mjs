/**
 * Sheranwala Bagh Baradari, Gujranwala: a square garden pavilion of dark red brick with a white triple
 * portal of cusped arches in the middle of each of its four like sides, blind arches beside it and a frieze of
 * brick diamonds under the flat roof, on a low brick terrace.
 *
 * Model axes: +Z the garden side with the steps (east-southeast), +X to the right of it, y 0 the lawn.
 * The square follows OpenStreetMap way 1042082744; heights are read from open photographs.
 */
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';

export const surfaces = {
  brick: { graph: 'brick_longformat', slot: 'wall', roughness: 0.9, metallic: 0 },
  trim: { graph: 'plaster_lime', slot: 'trim', roughness: 0.85, metallic: 0 },
  paving: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.92, metallic: 0 },
  roof: { graph: 'concrete_plain', slot: 'roof', roughness: 0.9, metallic: 0 },
};

const red = rgb('954643'),
  redBack = rgb('883d3b'),
  redLight = rgb('a1544c'),
  redDark = rgb('703432'),
  redFar = rgb('8e4340'),
  white = rgb('ebe5d9'),
  whiteShade = rgb('d3ccbe'),
  room = rgb('beb5a5'),
  painted = rgb('a99a84'),
  green = rgb('4f6b4e'),
  maroon = rgb('7a3a33'),
  frieze = rgb('d9d0bd'),
  wood = rgb('6d5a48'),
  floor = rgb('a8948c'),
  dark = rgb('5b5048'),
  terrace = rgb('b39a93'),
  edge = rgb('a25650'),
  lime = rgb('cbc4b5'),
  roofTint = rgb('b1a596');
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
/** Lobed arch line: an odd number of flat scallops with points between them that look into the opening, and a raised tip. */
function cusped(half, spring, rise, lobes) {
  const w = Math.PI / lobes,
    line = [[-half, spring]];
  for (let j = 0; j < lobes; j++) {
    const mid = j === (lobes - 1) / 2,
      steps = mid
        ? [
            [0.24, 1],
            [0.5, 1.12],
            [0.76, 1],
          ]
        : [
            [0.24, 1],
            [0.76, 1],
          ];
    for (const [t, k] of [...steps, ...(j + 1 < lobes ? [[1, 0.89]] : [])]) {
      const a = w * (j + t);
      line.push([-half * k * Math.cos(a), spring + rise * k * Math.sin(a)]);
    }
  }
  return [...line, [half, spring]];
}
/** Arch line from left to right over a half width; `pointed` bends the shoulders and gives a peak. */
function arch(half, spring, rise, n, pointed = false) {
  if (!rise)
    return [
      [-half, spring],
      [half, spring],
    ];
  if (pointed === 'cusp') return cusped(half, spring, rise, n);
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

const H = 6.75, // half the mapped square
  T = 0.55, // terrace over the lawn
  FLOOR = 0.72,
  SPRING = 2.4,
  PORTAL = 3.31,
  BAY = 1.4;
const square = (h) => [
  [-h, -h],
  [h, -h],
  [h, h],
  [-h, h],
];
/** A square course of the cornice, closed below and above. */
function course(out, h, y0, y1, tint) {
  prism(out, 'brick', square(h), y0, y1, tint);
  flat(out, 'brick', square(h), y0, tint, false);
}
/** Turned column on a square foot; `n` sides. */
function column(out, slot, x, z, n, tint, r = 1) {
  const F = frame(x, z, 0);
  slab(
    out,
    slot,
    F,
    [-0.25 * r, 0.25 * r],
    [FLOOR, FLOOR + 0.14],
    [-0.25 * r, 0.25 * r],
    tint,
    'u',
  );
  const profile = [
    [0.17, 0.14],
    [0.245, 0.3],
    [0.16, 0.46],
    [0.225, 0.62],
    [0.175, 1.42],
    [0.2, 1.46],
    [0.2, 1.68],
  ].map(([q, y]) => [q * r, FLOOR + y]);
  lathe(
    out,
    slot,
    [x, z],
    n > 6 ? profile : [profile[0], profile[1], profile[2], profile[3], profile[6]],
    n,
    tint,
  );
}
/** The same wall seen from its other side. */
const OUT = (F) => ({ o: F.o, s: neg(F.s), n: neg(F.n) });

function face(out, deg, detail) {
  const a = deg * DEG,
    F = frame(H * Math.sin(a), H * Math.cos(a), deg),
    G = OUT(F),
    lobes = detail > 1 ? 7 : 4,
    pointed = detail > 1 ? 'cusp' : true;
  // red wall beside the portal with three blind arches on each side
  const blind = [2, 3, 4].map((k) => ({
    s: k * BAY,
    half: 0.57,
    sill: FLOOR + 0.02,
    spring: SPRING,
    rise: 0.6,
    n: lobes,
    pointed,
    depth: 0.09,
    back: ['brick', redBack],
  }));
  wall(out, 'brick', F, 2.29, H, FLOOR - 0.02, PORTAL, 0, red, blind);
  wall(
    out,
    'brick',
    F,
    -H,
    -2.29,
    FLOOR - 0.02,
    PORTAL,
    0,
    red,
    blind.map((o) => ({ ...o, s: -o.s })),
  );
  // nine sunk panels above
  const panels = Array.from({ length: 9 }, (_, i) => ({
    s: (i - 4) * BAY,
    half: 0.6,
    sill: PORTAL + 0.07,
    spring: 3.74,
    depth: 0.05,
    back: ['brick', redBack],
  }));
  wall(out, 'brick', F, -H, H, PORTAL, 4.17, 0, red, panels);
  for (const s of [-1, 1]) {
    slab(
      out,
      'brick',
      F,
      [Math.min(s * 2.35, s * H), Math.max(s * 2.35, s * H)],
      [3.27, 3.34],
      [-0.02, 0.05],
      redLight,
      'b',
    );
    for (const k of [2.5, 3.5, 4.5]) {
      const c = at(F, s * k * BAY, 0, 0.01);
      if (detail > 1)
        lathe(
          out,
          'brick',
          [c[0], c[2]],
          [
            [0.13, FLOOR],
            [0.13, FLOOR + 0.12],
            [0.07, FLOOR + 0.2],
            [0.095, FLOOR + 0.42],
            [0.075, FLOOR + 0.55],
            [0.075, 2.3],
            [0.12, 2.36],
            [0.12, 2.46],
          ],
          8,
          redLight,
          { cap: true },
        );
      slab(
        out,
        'brick',
        F,
        [s * k * BAY - 0.05, s * k * BAY + 0.05],
        [detail > 1 ? 2.44 : FLOOR, 3.76],
        [-0.02, 0.055],
        redLight,
        'bu',
      );
    }
  }
  slab(out, 'brick', F, [-H, H], [3.76, 3.83], [-0.02, 0.05], redLight, 'b');
  // the white portal: a frame on two turned columns and two half columns
  const D = 0.06,
    B = 0.55,
    arches = [-BAY, 0, BAY].map((s) => ({
      s,
      half: 0.5,
      sill: SPRING,
      spring: SPRING,
      rise: 0.5,
      n: lobes,
      pointed,
      depth: D + B,
      open: true,
      side: ['trim', whiteShade],
    }));
  wall(out, 'trim', F, -2.29, 2.29, SPRING, PORTAL + 0.02, D, white, arches);
  wall(
    out,
    'trim',
    G,
    -2.1,
    2.1,
    SPRING,
    3.6,
    B,
    room,
    arches.map((o) => ({ ...o, depth: 0 })),
  );
  for (const s of [-BAY / 2, BAY / 2]) {
    quad(
      out,
      'trim',
      at(F, s - 0.2, SPRING, D),
      at(F, s + 0.2, SPRING, D),
      at(F, s + 0.2, SPRING, -B),
      at(F, s - 0.2, SPRING, -B),
      DOWN,
      whiteShade,
    );
    const c = at(F, s, 0, D - 0.26);
    column(out, 'trim', c[0], c[2], detail > 1 ? 12 : 6, white);
  }
  for (const s of [-1, 1]) {
    const [i, o] = [1.9, 2.29].map((v) => s * v);
    slab(
      out,
      'trim',
      F,
      [Math.min(i, o), Math.max(i, o)],
      [FLOOR - 0.02, SPRING],
      [-B, D],
      white,
      'u',
    );
    const c = at(F, s * 1.95, 0, D - 0.12);
    if (detail > 1) column(out, 'trim', c[0], c[2], 10, white, 0.8);
  }
  slab(out, 'trim', F, [-2.33, 2.33], [PORTAL - 0.09, PORTAL + 0.02], [-0.02, 0.12], white, 'b');
  for (const s of [-BAY / 2, BAY / 2])
    slab(
      out,
      'trim',
      F,
      [s - 0.07, s + 0.07],
      [SPRING + 0.02, PORTAL - 0.09],
      [D - 0.02, 0.1],
      white,
      'btu',
    );
  // the arm between portal and hall
  const deep = [
    at(F, -2.1, FLOOR, -B),
    at(F, -2.1, FLOOR, -2.85),
    at(F, -2.1, 3.6, -2.85),
    at(F, -2.1, 3.6, -B),
  ];
  quad(out, 'trim', ...deep, F.s, room);
  const mirror = [
    at(F, 2.1, FLOOR, -B),
    at(F, 2.1, FLOOR, -2.85),
    at(F, 2.1, 3.6, -2.85),
    at(F, 2.1, 3.6, -B),
  ];
  quad(out, 'trim', ...mirror, neg(F.s), room);
  quad(
    out,
    'trim',
    at(F, -2.1, 3.6, -B),
    at(F, 2.1, 3.6, -B),
    at(F, 2.1, 3.6, -2.85),
    at(F, -2.1, 3.6, -2.85),
    DOWN,
    room,
  );
  // the painted hall: three open arches between blind ones
  const inner = [-BAY, 0, BAY].map((s) => ({
    s,
    half: 0.47,
    sill: FLOOR,
    spring: 2.25,
    rise: 0.5,
    n: lobes,
    pointed,
    depth: 0.4,
    open: true,
    side: ['trim', maroon],
  }));
  wall(out, 'trim', F, -2.1, 2.1, FLOOR, 3.6, -2.85, painted, inner);
  const side = [-2, 2].map((k) => ({
    s: k * BAY,
    half: 0.45,
    sill: FLOOR + 0.02,
    spring: 2.25,
    rise: 0.5,
    n: lobes,
    pointed,
    depth: 0.1,
    back: ['trim', green],
  }));
  wall(out, 'trim', G, -3.5, 3.5, FLOOR, 4.12, 3.25, painted, [
    ...inner.map((o) => ({ ...o, depth: 0 })),
    ...(detail > 1 ? side : []),
  ]);
  if (detail > 1)
    for (let k = -2; k <= 2; k++)
      slab(
        out,
        'trim',
        G,
        [k * BAY - 0.56, k * BAY + 0.56],
        [3.15, 3.62],
        [3.23, 3.28],
        frieze,
        'b',
      );
}

function pavilion(out, detail) {
  const n = detail > 1 ? 36 : 0;
  for (const deg of [0, 90, 180, 270]) {
    face(out, deg, detail);
    const F = frame(H * Math.sin(deg * DEG), H * Math.cos(deg * DEG), deg);
    for (let i = 0; i < n; i++) {
      const s = (i - (n - 1) / 2) * 0.376,
        tip = at(F, s, 4.735, 0.16),
        rim = [
          at(F, s - 0.15, 4.735, 0.05),
          at(F, s, 4.58, 0.05),
          at(F, s + 0.15, 4.735, 0.05),
          at(F, s, 4.89, 0.05),
        ],
        way = [
          [-1, -1],
          [1, -1],
          [1, 1],
          [-1, 1],
        ];
      rim.forEach((p, k) =>
        tri(
          out,
          'brick',
          p,
          rim[(k + 1) % 4],
          tip,
          F.n.map((v, j) => v + F.s[j] * way[k][0] * 0.5 + (j === 1 ? way[k][1] * 0.5 : 0)),
          redLight,
        ),
      );
    }
  }
  flat(out, 'paving', square(H - 0.02), FLOOR, floor);
  flat(out, 'trim', square(3.5), 4.12, wood, false);
  course(out, H + 0.06, 0.3, FLOOR - 0.01, redLight);
  course(out, H + 0.12, 4.15, 4.24, redLight);
  course(out, H + 0.06, 4.24, 4.5, red);
  course(out, H + 0.14, 4.48, 4.57, redLight);
  // frieze ground, coping and flat roof
  prism(out, 'brick', square(H + 0.05), 4.57, 4.92, redDark, { top: false });
  const h = H + 0.17,
    r = H - 0.12;
  prism(out, 'brick', square(h), 4.9, 5, redLight, { top: false });
  square(1).forEach(([x, z], i) => {
    const [u, w] = square(1)[(i + 1) % 4];
    quad(
      out,
      'brick',
      [x * h, 5, z * h],
      [u * h, 5, w * h],
      [u * r, 5, w * r],
      [x * r, 5, z * r],
      UP,
      redLight,
    );
    const e = H + 0.05;
    quad(
      out,
      'brick',
      [x * h, 4.9, z * h],
      [u * h, 4.9, w * h],
      [u * e, 4.9, w * e],
      [x * e, 4.9, z * e],
      DOWN,
      redLight,
    );
    quad(
      out,
      'brick',
      [x * r, 4.82, z * r],
      [u * r, 4.82, w * r],
      [u * r, 5, w * r],
      [x * r, 5, z * r],
      [-(x + u), 0, -(z + w)],
      red,
    );
  });
  flat(out, 'roof', square(r), 4.82, roofTint);
}

/** Terrace of brick paving: seven meters deep on the garden side, two on the others. */
function ground(out, detail) {
  const [x, z0, z1] = [8.75, -8.75, 13.75],
    ring = [
      [-x, z0],
      [x, z0],
      [x, z1],
      [-x, z1],
    ];
  prism(out, 'paving', ring, -1.7, T, edge, { topTint: terrace });
  if (!detail) return;
  const F = frame(0, z1, 0);
  slab(out, 'paving', F, [-2, 2], [-1.7, 0.36], [-0.05, 0.38], lime, 'bu');
  slab(out, 'paving', F, [-2.3, 2.3], [-1.7, 0.18], [-0.05, 0.8], lime, 'bu');
}

function far(out) {
  ground(out, 0);
  prism(out, 'brick', square(H + 0.03), T - 0.1, 4.4, redFar, { top: false });
  course(out, H + 0.14, 4.4, 5, redFar);
  flat(out, 'roof', square(H - 0.1), 5.02, roofTint);
  for (const deg of [0, 90, 180, 270]) {
    const F = frame(H * Math.sin(deg * DEG), H * Math.cos(deg * DEG), deg);
    slab(out, 'trim', F, [-2.29, 2.29], [T, PORTAL], [0, 0.12], white, 'bu');
    for (const s of [-BAY, 0, BAY]) panel(out, 'trim', F, s - 0.5, s + 0.5, FLOOR, 2.8, 0.18, dark);
    for (const s of [2, 3, 4, -2, -3, -4])
      panel(out, 'brick', F, s * BAY - 0.55, s * BAY + 0.55, FLOOR, 2.9, 0.08, redBack);
  }
}

export const buildSkyline = far;
export const buildDistrict = (out) => {
  pavilion(out, 1);
  ground(out, 1);
};
export const buildMaster = (out) => {
  pavilion(out, 2);
  ground(out, 2);
};
