/**
 * Rawalpindi railway station: a long range of rough brown stone. In front runs an arcade of ten arches with the
 * name in red letters; above it rise the hall with its green roofs, three steep stone gables left of the middle and
 * two on the right, a battlemented tower with a green pyramid roof behind them and a smaller tower at either end.
 *
 * Model axes: +Z the front toward the forecourt (south-southwest), x 0 the middle of the arcade, z 0 its front, y 0 the
 * forecourt. Outline after OSM way 810454622; the rest is solved from seven open photographs.
 */
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';

export const surfaces = {
  wall: { graph: 'stone_ashlar', slot: 'wall', roughness: 0.92, metallic: 0 },
  roof: { graph: 'metal_corrugated', slot: 'roof', roughness: 0.7, metallic: 0.1 },
  deck: { graph: 'concrete_plain', slot: 'roof', roughness: 0.92, metallic: 0 },
  glass: {
    localRef: 'palette:#fefefe',
    name: 'Dark window panes',
    slot: 'window',
    roughness: 0.4,
    metallic: 0.05,
  },
  trim: {
    localRef: 'palette:#ffffff',
    name: 'Plaster, letters, window frames and iron crests',
    slot: 'trim',
    roughness: 0.85,
    metallic: 0,
  },
  base: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.9, metallic: 0 },
};

const stone = rgb('b49d81'),
  stoneDark = rgb('a08b72'),
  ashlar = rgb('ccb294'),
  coping = rgb('d2bda0'),
  yellow = rgb('d3bb8a'),
  yellow2 = rgb('c2ab7d'),
  green = rgb('6aa391'),
  greenDark = rgb('57897b'),
  crest = rgb('2f5a50'),
  louvre = rgb('2c3a39'),
  gray = rgb('b9bab7'),
  gray2 = rgb('8f918f'),
  slate = rgb('b3aa9c'),
  floor = rgb('b9b0a3'),
  plaster = rgb('d3b98c'),
  dado = rgb('8d5f41'),
  dark = rgb('2b2724'),
  pane = rgb('3a4244'),
  frameTint = rgb('d9dcd3'),
  board = rgb('2f2725'),
  letter = rgb('b8492c'),
  flagGreen = rgb('2f6147'),
  white = rgb('e8e6df'),
  steel = rgb('5c6a68'),
  redPaint = rgb('a5402f');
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
    if (!o.noHead)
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

const FOOT = -3.5,
  FF = frame(0, 0, 0),
  BB = frame(0, 0, 180),
  RR = frame(0, 0, 90),
  LL = frame(0, 0, 270);
/** Arcade: ten arches 4.42 m apart between two end walls. */
const BAY = 4.42,
  ARCHES = Array.from({ length: 10 }, (_, i) => BAY * (i - 4.5)),
  AX = 22.75,
  AZ = -0.5,
  AIN = -1.2,
  ATOP = 5.65,
  DECK = 5;
/** Hall behind it on a grid of 4.36 m; three gables, two gables, plain bays between them. */
const GRID = 4.36,
  TRIPLE = [-10.99, -6.63, -2.27],
  PAIR = [15.17, 19.53],
  PLAIN = [-19.71, -15.35, 2.09, 6.45, 10.81],
  HL = -23.8,
  HR = 25,
  HZ = -7.8,
  GZ = -7.4,
  EAVE = 8.95,
  BACK = -19;
const LEFT = -94,
  BLOCK = -53.6,
  RIGHT = 32.2,
  REAR = -29.8,
  WING = 8.7;

/** A flat polygon in a wall plane, fanned from the middle of its foot. */
function shape(out, slot, F, pts, d, tint) {
  const m = [(pts[0][0] + pts[pts.length - 1][0]) / 2, pts[0][1]];
  for (let i = 0; i + 1 < pts.length; i++)
    tri(out, slot, at(F, ...m, d), at(F, ...pts[i], d), at(F, ...pts[i + 1], d), F.n, tint);
}
const archShape = (s, half, sill, spring, rise, n, pointed = false) => [
  [s - half, sill],
  ...arch(half, spring, rise, n, pointed).map(([a, h]) => [a + s, h]),
  [s + half, sill],
];
/** A row of battlements along s. */
function merlons(out, F, s0, s1, h0, h1, d0, d1, n, tint) {
  const w = (s1 - s0) / (n + (n - 1) * 0.85);
  for (let i = 0; i < n; i++)
    slab(out, 'wall', F, [s0 + i * w * 1.85, s0 + i * w * 1.85 + w], [h0, h1], [d0, d1], tint, 'u');
}
/** Two roof slopes over a gable that faces the front, closed at the back. */
function saddle(out, x, half, ridge, foot, z0, z1, tint, back = true) {
  for (const k of [-1, 1])
    quad(
      out,
      'roof',
      [x, ridge, z0],
      [x, ridge, z1],
      [x + k * half, foot, z1],
      [x + k * half, foot, z0],
      [k * (ridge - foot), half, 0],
      tint,
    );
  if (back)
    tri(
      out,
      'wall',
      [x, ridge, z1],
      [x - half, foot, z1],
      [x + half, foot, z1],
      [0, 0, -1],
      stoneDark,
    );
}
/** Stone gable on the front with its sloping coping, blind arch and small pointed window. */
function gable(out, x, apex, foot, detail) {
  const half = GRID / 2,
    d = GZ;
  tri(out, 'wall', [x - half, foot, d], [x + half, foot, d], [x, apex, d], [0, 0, 1], stone);
  if (!detail) return;
  const w = 0.5,
    rise = (apex - foot) / half,
    t = detail === 2 ? 0.16 : 0.1;
  // Coping: a sloping band on either side, thick enough to stand over the roof.
  for (const k of [-1, 1]) {
    const o = [
      [x, apex + 0.35],
      [x + k * half, foot + 0.35 - 0.05],
      [x + k * half, foot - w * 1.1],
      [x, apex - w * rise * 0.62],
    ];
    const p = ([a, b], z) => [a, b, z];
    quad(
      out,
      'wall',
      p(o[0], d + t),
      p(o[1], d + t),
      p(o[2], d + t),
      p(o[3], d + t),
      [0, 0, 1],
      coping,
    );
    quad(
      out,
      'wall',
      p(o[0], d + t),
      p(o[1], d + t),
      p(o[1], d - 0.55),
      p(o[0], d - 0.55),
      [k * rise, 1, 0],
      coping,
    );
    quad(
      out,
      'wall',
      p(o[0], d - 0.55),
      p(o[1], d - 0.55),
      p([o[1][0], o[1][1] - 0.4], d - 0.55),
      p([x, apex - 0.5], d - 0.55),
      [0, 0, -1],
      coping,
    );
    if (detail === 2)
      quad(
        out,
        'wall',
        p(o[3], d + t),
        p(o[2], d + t),
        p(o[2], d),
        p(o[3], d),
        [-k * rise, -1, 0],
        coping,
      );
    quad(
      out,
      'wall',
      p(o[1], d + t),
      p(o[1], d - 0.55),
      p(o[2], d - 0.55),
      p(o[2], d + t),
      [k, 0, 0],
      coping,
    );
  }
  if (detail === 2) {
    archBand(
      out,
      'wall',
      FF,
      { s: x, half: 1.6, spring: foot - 0.75, rise: 0.85, n: 8, foot: foot - 0.75 },
      0.42,
      d,
      d + 0.08,
      ashlar,
    );
    const win = {
      s: x,
      half: 0.36,
      sill: apex - 2.85,
      spring: apex - 2.5,
      rise: 0.6,
      n: 6,
      pointed: true,
    };
    archBand(out, 'wall', FF, win, 0.3, d, d + 0.08, ashlar);
    slab(
      out,
      'wall',
      FF,
      [x - 0.8, x + 0.8],
      [apex - 3.1, apex - 2.85],
      [d, d + 0.16],
      ashlar,
      'b',
    );
    shape(
      out,
      'trim',
      FF,
      archShape(x, 0.36, win.sill, win.spring, 0.6, 6, true),
      d + 0.03,
      frameTint,
    );
    for (const k of [-1, 1])
      shape(
        out,
        'glass',
        FF,
        archShape(x + k * 0.15, 0.12, win.sill + 0.08, win.spring + 0.05, 0.28, 4, true),
        d + 0.06,
        pane,
      );
  } else
    shape(
      out,
      'glass',
      FF,
      archShape(x, 0.36, apex - 2.85, apex - 2.5, 0.6, 4, true),
      d + 0.08,
      pane,
    );
}
/** Low window of a hall bay under its blind arch. */
function hallWindow(out, x, d, head, detail) {
  panel(out, 'glass', FF, x - 1.3, x + 1.3, 6, head, d + 0.05, pane);
  if (detail < 2) return;
  for (const h of [6, 6.75, head - 0.07])
    panel(out, 'trim', FF, x - 1.3, x + 1.3, h, h + 0.07, d + 0.08, frameTint);
  for (let i = 0; i <= 5; i++)
    panel(out, 'trim', FF, x - 1.3 + i * 0.506, x - 1.23 + i * 0.506, 6, head, d + 0.11, frameTint);
}

const STROKES = {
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
  W: [
    [
      [0, 1],
      [0.22, 0],
      [0.45, 0.75],
      [0.68, 0],
      [0.9, 1],
    ],
  ],
  L: [
    [
      [0, 1],
      [0, 0],
      [0.55, 0],
    ],
  ],
  P: [
    [
      [0, 0],
      [0, 1],
      [0.6, 1],
      [0.6, 0.48],
      [0, 0.48],
    ],
  ],
  I: [
    [
      [0.1, 0],
      [0.1, 1],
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
  Y: [
    [
      [0, 1],
      [0.32, 0.5],
      [0.64, 1],
    ],
    [
      [0.32, 0.5],
      [0.32, 0],
    ],
  ],
  S: [
    [
      [0.6, 1],
      [0, 1],
      [0, 0.52],
      [0.6, 0.48],
      [0.6, 0],
      [0, 0],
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
  O: [
    [
      [0, 0],
      [0, 1],
      [0.65, 1],
      [0.65, 0],
      [0, 0],
    ],
  ],
};
const WIDTH = {
  R: 0.65,
  A: 0.7,
  W: 0.9,
  L: 0.55,
  P: 0.6,
  I: 0.2,
  N: 0.6,
  D: 0.65,
  Y: 0.64,
  S: 0.6,
  T: 0.7,
  O: 0.65,
};
/** Block letters made of straight strokes, centered on s. */
function lettering(out, F, text, s, h, size, d, tint) {
  const gap = 0.32,
    long = [...text].reduce((sum, c) => sum + (c === ' ' ? 0.5 : WIDTH[c] + gap), -gap),
    t = 0.09;
  let from = -long / 2;
  for (const c of text) {
    if (c === ' ') {
      from += 0.5;
      continue;
    }
    for (const line of STROKES[c])
      for (let i = 0; i + 1 < line.length; i++) {
        const [a, b] = [line[i], line[i + 1]],
          l = Math.hypot(b[0] - a[0], b[1] - a[1]),
          [ux, uy] = [((b[0] - a[0]) / l) * t, ((b[1] - a[1]) / l) * t],
          p = (x, y) => at(F, s + (from + x) * size, h + y * size, d + (i % 2) * 0.004);
        const e = i ? 1 : -1,
          f = i + 2 < line.length ? 1 : 1;
        quad(
          out,
          'trim',
          p(a[0] + ux * e - uy, a[1] + uy * e + ux),
          p(b[0] + ux * f - uy, b[1] + uy * f + ux),
          p(b[0] + ux * f + uy, b[1] + uy * f - ux),
          p(a[0] + ux * e + uy, a[1] + uy * e - ux),
          F.n,
          tint,
        );
      }
    from += WIDTH[c] + gap;
  }
}

function arcade(out, detail) {
  if (!detail) {
    panel(out, 'wall', FF, -AX, AX, FOOT, ATOP, 0, stone);
    for (const F of [LL, RR])
      panel(out, 'wall', F, F === LL ? HZ : 0, F === LL ? 0 : -GZ, FOOT, ATOP, AX, ashlar);
    panel(out, 'trim', FF, -20, 20, 0, 3.2, 0.08, rgb('6b584b'));
    flat(
      out,
      'deck',
      [
        [-AX, 0],
        [AX, 0],
        [AX, HZ],
        [-AX, HZ],
      ],
      ATOP,
      slate,
    );
    return;
  }
  const near = detail === 2,
    open = ARCHES.map((s) => ({
      s,
      half: 1.55,
      sill: 0.12,
      spring: 2.35,
      rise: 1.35,
      n: near ? 10 : 4,
      depth: 0.7,
      back: null,
      side: ['wall', ashlar],
      open: true,
    })),
    xi = AX - 1;
  wall(out, 'wall', FF, -xi, xi, 0.12, ATOP, AZ, stone, open);
  panel(out, 'base', FF, -xi, xi, FOOT, 0.12, AZ, ashlar);
  // Inner side of the front wall, plastered.
  wall(
    out,
    'trim',
    BB,
    -xi,
    xi,
    0.12,
    4.6,
    -AIN,
    plaster,
    open.map((o) => ({ ...o, s: -o.s, depth: 0 })),
  );
  flat(
    out,
    'base',
    [
      [-xi, AZ],
      [xi, AZ],
      [xi, HZ],
      [-xi, HZ],
    ],
    0.12,
    floor,
  );
  flat(
    out,
    'trim',
    [
      [-xi, AIN],
      [xi, AIN],
      [xi, HZ],
      [-xi, HZ],
    ],
    4.6,
    plaster,
    false,
  );
  flat(
    out,
    'deck',
    [
      [-xi, AIN],
      [xi, AIN],
      [xi, HZ],
      [-xi, HZ],
    ],
    DECK,
    slate,
  );
  panel(out, 'wall', BB, -xi, xi, DECK, near ? ATOP - 0.2 : ATOP, -AIN, stoneDark);
  for (const F of [LL, RR])
    panel(out, 'wall', F, F === LL ? AIN : -AZ, F === LL ? AZ : -AIN, 0.12, 4.6, xi - 0.01, ashlar);
  // Back wall with the arched doors of the hall.
  const doors = ARCHES.map((s, i) => ({ s, half: i % 3 === 1 ? 1.25 : 0.95, n: near ? 6 : 3 }));
  wall(
    out,
    'trim',
    FF,
    -xi,
    xi,
    0.12,
    1.6,
    GZ,
    dado,
    doors.map((o) => ({
      ...o,
      sill: 0.12,
      spring: 1.6,
      rise: 0,
      depth: 0.35,
      back: ['trim', dark],
      open: true,
      noHead: true,
    })),
  );
  wall(
    out,
    'trim',
    FF,
    -xi,
    xi,
    1.6,
    4.6,
    GZ,
    plaster,
    doors.map((o) => ({
      ...o,
      sill: 1.6,
      spring: 2.2,
      rise: 0.95,
      depth: 0.35,
      back: ['trim', dark],
      open: true,
    })),
  );
  if (near) {
    slab(out, 'wall', FF, [-xi, xi], [ATOP - 0.2, ATOP], [AIN, AZ + 0.1], coping, 'lr');
    open.forEach((o) =>
      archBand(out, 'wall', FF, { ...o, foot: 2.35 }, 0.48, AZ, AZ + 0.06, ashlar),
    );
    for (let i = 0; i <= 10; i++) {
      const a = i ? ARCHES[i - 1] + 1.55 : -xi,
        b = i < 10 ? ARCHES[i] - 1.55 : xi;
      panel(out, 'wall', FF, a, b, 0.12, 2.35, AZ + 0.06, ashlar);
      slab(
        out,
        'wall',
        FF,
        [a - (i ? 0.1 : 0), b + (i < 10 ? 0.1 : 0)],
        [FOOT, 0.45],
        [AZ - 0.7, AZ + 0.16],
        ashlar,
        'u',
      );
      if (i && i < 10)
        panel(out, 'trim', FF, (a + b) / 2 - 0.04, (a + b) / 2 + 0.04, 0.6, 2.7, AZ + 0.09, dark);
    }
    // Lanterns on iron brackets.
    for (const i of [0, 2, 4, 6, 8]) {
      const s = ARCHES[i] + BAY / 2;
      slab(out, 'trim', FF, [s - 0.03, s + 0.03], [3.42, 3.48], [AZ, 0.25], dark, 'b');
      lathe(
        out,
        'trim',
        [s, 0.25],
        [
          [0.1, 3.45],
          [0.22, 3.95],
          [0.3, 4],
          [0.06, 4.25],
          [0, 4.35],
        ],
        6,
        dark,
      );
    }
  } else panel(out, 'wall', FF, -xi, xi, ATOP - 0.25, ATOP, AZ + 0.08, coping);
  // Name in red letters on a dark board.
  slab(out, 'trim', FF, [-10.7, 5], [5.75, 6.7], [AIN + 0.1, AIN + 0.25], board, '');
  if (near) {
    lettering(out, FF, 'RAWALPINDI RAILWAY STATION', -2.85, 5.89, 0.67, AIN + 0.29, letter);
    for (let i = 0; i < 6; i++)
      slab(
        out,
        'trim',
        FF,
        [-10 + i * 2.85, -9.94 + i * 2.85],
        [DECK, 5.8],
        [AIN + 0.02, AIN + 0.08],
        dark,
        'u',
      );
  } else panel(out, 'trim', FF, -10.1, 4.4, 5.95, 6.5, AIN + 0.32, rgb('7d3a29'));
  // End walls with one wide arch each.
  for (const k of [-1, 1]) {
    const F = k < 0 ? LL : RR,
      G = k < 0 ? RR : LL,
      mid = k * 3.4,
      o = {
        s: mid,
        half: 2.55,
        sill: 0.12,
        spring: 2.5,
        rise: 1.5,
        n: near ? 10 : 4,
        depth: 1,
        back: null,
        side: ['wall', ashlar],
        open: true,
      },
      zb = k < 0 ? HZ : GZ,
      a = k < 0 ? zb : 0,
      b = k < 0 ? 0 : -zb;
    wall(out, 'wall', F, a, b, 0.12, ATOP, AX, ashlar, [o]);
    panel(out, 'base', F, a, b, FOOT, 0.12, AX, ashlar);
    wall(out, 'wall', G, -b, -a, 0.12, ATOP, -xi, ashlar, [{ ...o, s: -mid, depth: 0 }]);
    panel(
      out,
      'wall',
      FF,
      Math.min(k * AX, k * xi),
      Math.max(k * AX, k * xi),
      FOOT,
      ATOP,
      0,
      ashlar,
    );
    flat(
      out,
      'wall',
      [
        [k * AX, 0],
        [k * xi, 0],
        [k * xi, zb],
        [k * AX, zb],
      ],
      ATOP,
      coping,
    );
    flat(
      out,
      'base',
      [
        [k * AX, -0.8],
        [k * xi, -0.8],
        [k * xi, -6],
        [k * AX, -6],
      ],
      0.12,
      floor,
    );
    if (near) {
      archBand(out, 'wall', F, { ...o, foot: 2.5 }, 0.5, AX, AX + 0.06, coping);
      slab(
        out,
        'wall',
        FF,
        [Math.min(k * AX, k * xi) - 0.06, Math.max(k * AX, k * xi) + 0.06],
        [FOOT, 0.45],
        [-0.85, 0.1],
        ashlar,
        'bu',
      );
    }
  }
}

/** Slope of the main roof: [z, y] from the front eave to the ridge. */
const PENT = [
    [-7.15, EAVE],
    [-10.1, 10.7],
  ],
  UPPER = [
    [-9.85, 11.15],
    [-13.4, 12.3],
  ],
  MID = -13.4;
function hall(out, detail) {
  const near = detail === 2,
    foot = detail ? DECK - 0.1 : ATOP,
    x1 = PAIR[0] - GRID / 2;
  // Front wall over the arcade: plain bays set back a little, gable bays flush.
  const bay = (x) => [x - GRID / 2, x + GRID / 2];
  const plain = [
    [HL, bay(PLAIN[1])[1]],
    [bay(PLAIN[2])[0], bay(PLAIN[4])[1]],
  ];
  for (const [a, b] of plain) panel(out, 'wall', FF, a, b, foot, EAVE, HZ, stoneDark);
  for (const [list, apex] of [
    [TRIPLE, 13.1],
    [PAIR, 11.9],
  ]) {
    const a = list[0] - GRID / 2,
      b = list[list.length - 1] + GRID / 2;
    panel(out, 'wall', FF, a, b, foot, EAVE, GZ, stone);
    for (const F of [LL, RR]) {
      const s = F === LL ? [HZ, GZ] : [-GZ, -HZ];
      if (F === LL || list === TRIPLE)
        panel(out, 'wall', F, ...s, foot, EAVE, F === LL ? -a : b, stone);
    }
    for (const x of list) {
      gable(out, x, apex, EAVE, detail);
      if (detail) hallWindow(out, x, GZ, 7.35, detail);
      saddle(out, x, GRID / 2, apex - 0.4, EAVE, GZ, list === TRIPLE ? -16.95 : BACK, green);
      if (near)
        slab(
          out,
          'trim',
          frame(x, 0, 0),
          [-0.04, 0.04],
          [apex - 0.42, apex - 0.18],
          [list === TRIPLE ? -16.9 : BACK, GZ - 0.55],
          crest,
          'u',
        );
    }
    if (near)
      for (let i = 0; i <= list.length; i++) {
        const s = a + i * GRID;
        slab(out, 'wall', FF, [s - 0.34, s + 0.34], [foot, 7.5], [GZ, GZ + 0.12], stone, 'bu');
        slab(out, 'wall', FF, [s - 0.45, s + 0.45], [7.5, 7.75], [GZ, GZ + 0.22], ashlar, 'b');
        slab(out, 'wall', FF, [s - 0.4, s + 0.4], [8.15, 8.75], [GZ, GZ + 0.3], coping, 'b');
      }
  }
  if (detail)
    for (const x of PLAIN) {
      hallWindow(out, x, HZ, 7.3, detail);
      if (near) {
        archBand(
          out,
          'wall',
          FF,
          { s: x, half: 1.55, spring: 7.75, rise: 0.75, n: 8, foot: 7.75 },
          0.36,
          HZ,
          HZ + 0.08,
          ashlar,
        );
        for (const k of [-1, 1])
          slab(
            out,
            'wall',
            FF,
            [x + k * 2.02 - 0.16, x + k * 2.02 + 0.16],
            [foot, 7.75],
            [HZ, HZ + 0.1],
            ashlar,
            'bu',
          );
      }
    }
  // Corner piers of the front.
  panel(out, 'wall', FF, PAIR[1] + GRID / 2, HR, FOOT, EAVE + 0.15, GZ, stone);
  panel(out, 'wall', FF, HL, -AX, FOOT, EAVE, HZ, stoneDark);
  if (near)
    slab(
      out,
      'wall',
      FF,
      [PAIR[1] + GRID / 2, HR + 0.1],
      [EAVE - 0.1, EAVE + 0.15],
      [GZ - 0.5, GZ + 0.14],
      coping,
      '',
    );
  // Main roof: lean-to, dark louvre band, upper roof with its crest, and the same behind.
  for (const k of [1, -1]) {
    const z = (v) => (k > 0 ? v : 2 * MID - v),
      strip = ([a, ya], [b, yb], tint) =>
        quad(
          out,
          'roof',
          [HL + 0.5, ya, z(a)],
          [x1, ya, z(a)],
          [x1, yb, z(b)],
          [HL + 0.5, yb, z(b)],
          [0, 1, k * 0.4],
          tint,
        );
    strip(PENT[0], PENT[1], green);
    strip(UPPER[0], UPPER[1], green);
    const F = k > 0 ? FF : BB,
      s = k > 0 ? [HL + 0.5, x1] : [-x1, -HL - 0.5];
    panel(out, 'trim', F, ...s, 10.6, 11.2, k * z(-10.1), louvre);
    if (near) {
      quad(
        out,
        'roof',
        [HL + 0.5, 11.1, z(-9.85)],
        [x1, 11.1, z(-9.85)],
        [x1, 11.2, z(-10.1)],
        [HL + 0.5, 11.2, z(-10.1)],
        DOWN,
        greenDark,
      );
      panel(out, 'roof', F, ...s, 11.1, 11.15, k * z(-9.85), greenDark);
      panel(out, 'roof', F, ...s, EAVE - 0.12, EAVE, k * z(-7.15), greenDark);
      quad(
        out,
        'roof',
        [HL + 0.5, EAVE - 0.12, z(-7.15)],
        [x1, EAVE - 0.12, z(-7.15)],
        [x1, EAVE - 0.12, z(HZ)],
        [HL + 0.5, EAVE - 0.12, z(HZ)],
        DOWN,
        greenDark,
      );
      const e = (x, y, v) => [x, y, z(v)];
      quad(
        out,
        'roof',
        e(HL + 0.5, EAVE - 0.12, -7.15),
        e(HL + 0.5, EAVE, -7.15),
        e(HL + 0.5, 9.33, HZ),
        e(HL + 0.5, EAVE - 0.12, HZ),
        [-1, 0, 0],
        greenDark,
      );
      quad(
        out,
        'roof',
        e(x1, EAVE - 0.12, -7.15),
        e(x1, EAVE, -7.15),
        e(x1, EAVE, HZ),
        e(x1, EAVE - 0.12, HZ),
        [1, 0, 0],
        greenDark,
      );
    }
  }
  if (near) {
    slab(out, 'trim', FF, [HL + 0.6, x1], [12.25, 12.4], [MID - 0.04, MID + 0.04], crest, 'u');
    for (let x = HL + 1; x < x1; x += 1.05)
      for (const k of [-1, 1])
        tri(
          out,
          'trim',
          [x - 0.14, 12.4, MID],
          [x + 0.14, 12.4, MID],
          [x, 12.68, MID],
          [0, 0, k],
          crest,
        );
  }
  // Right end of the main roof over the valley of the pair of gables.
  quad(
    out,
    'wall',
    [x1, EAVE, -7.15],
    [x1, EAVE, 2 * MID + 7.15],
    [x1, 10.7, 2 * MID + 10.1],
    [x1, 10.7, -10.1],
    [1, 0, 0],
    stoneDark,
  );
  const lip = 11.231;
  tri(
    out,
    'wall',
    [x1, lip, -10.1],
    [x1, lip, 2 * MID + 10.1],
    [x1, 12.3, MID],
    [1, 0, 0],
    stoneDark,
  );
  quad(
    out,
    'wall',
    [x1, 10.7, -10.1],
    [x1, 10.7, 2 * MID + 10.1],
    [x1, lip, 2 * MID + 10.1],
    [x1, lip, -10.1],
    [1, 0, 0],
    stoneDark,
  );
  if (near)
    for (const z of [(v) => v, (v) => 2 * MID - v])
      quad(
        out,
        'roof',
        [x1, 11.1, z(-9.85)],
        [x1, 11.15, z(-9.85)],
        [x1, lip, z(-10.1)],
        [x1, 11.2, z(-10.1)],
        [1, 0, 0],
        greenDark,
      );
  // Stone end wall on the left, stepped with two stacks.
  const end = [
    [GZ + 0.05, 8.6],
    [GZ + 0.05, 9.7],
    [-9.7, 11.3],
    [-10.3, 11.6],
    [MID, 13],
    [-16.5, 11.6],
    [-17.1, 11.3],
    [BACK, 9.7],
    [BACK, 8.6],
  ];
  for (const [x, n] of [
    [HL, -1],
    [HL + 0.6, 1],
  ])
    for (let i = 0; i + 1 < end.length; i++)
      tri(
        out,
        'wall',
        [x, 8.6, MID],
        [x, end[i][1], end[i][0]],
        [x, end[i + 1][1], end[i + 1][0]],
        [n, 0, 0],
        ashlar,
      );
  for (let i = 0; i + 1 < end.length; i++) {
    const [a, b] = [end[i], end[i + 1]];
    quad(
      out,
      'wall',
      [HL, a[1], a[0]],
      [HL + 0.6, a[1], a[0]],
      [HL + 0.6, b[1], b[0]],
      [HL, b[1], b[0]],
      a[0] === b[0] ? [0, 0, i ? -1 : 1] : UP,
      coping,
    );
  }
  if (near)
    for (const z of [-9.4, -11])
      prism(
        out,
        'wall',
        [
          [HL - 0.05, z - 0.4],
          [HL + 0.75, z - 0.4],
          [HL + 0.75, z + 0.4],
          [HL - 0.05, z + 0.4],
        ],
        10.5,
        z < -10 ? 12.5 : 11.9,
        ashlar,
      );
  slab(out, 'wall', FF, [HL, HL + 0.6], [FOOT, 8.6], [HZ, GZ + 0.05], stone, 'blu');
  // Low roof and three small gables on the right end.
  const xr = PAIR[1] + GRID / 2;
  quad(
    out,
    'roof',
    [xr - 0.15, EAVE + 0.15, GZ - 0.4],
    [HR, EAVE + 0.15, GZ - 0.4],
    [HR, 9.7, -8.7],
    [xr - 0.66, 9.7, -8.7],
    [0, 1, 0.4],
    green,
  );
  quad(
    out,
    'wall',
    [xr, 8.5, -8.7],
    [HR, 8.5, -8.7],
    [HR, 9.7, -8.7],
    [xr - 0.66, 9.7, -8.7],
    [0, 0, -1],
    stoneDark,
  );
  panel(out, 'wall', RR, -GZ, -BACK, FOOT, 8.6, HR, stone);
  tri(out, 'wall', [HR, 8.6, GZ], [HR, 9.7, -8.7], [HR, 8.6, -8.7], [1, 0, 0], stone);
  tri(
    out,
    'wall',
    [HR, 8.6, GZ],
    [HR, EAVE + 0.15, GZ],
    [HR, EAVE + 0.15, GZ - 0.4],
    [1, 0, 0],
    stone,
  );
  tri(out, 'wall', [HR, 8.6, GZ], [HR, EAVE + 0.15, GZ - 0.4], [HR, 9.7, -8.7], [1, 0, 0], stone);
  const mini = [-9.8, -12, -14.2];
  for (const z of mini) {
    tri(out, 'wall', [HR, 8.6, z + 1.1], [HR, 8.6, z - 1.1], [HR, 10.3, z], [1, 0, 0], stone);
    for (const k of [-1, 1]) {
      quad(
        out,
        'roof',
        [HR, 10.25, z],
        [xr - 1.15, 10.25, z],
        [xr, 8.55, z + k * 1.1],
        [HR, 8.55, z + k * 1.1],
        [0, 1.1, k * 1.7],
        green,
      );
      if (near) {
        const p = (x, y, w) => [x, y, z + k * w];
        quad(
          out,
          'wall',
          p(HR + 0.12, 10.65, 0),
          p(HR + 0.12, 8.95, 1.1),
          p(HR + 0.12, 8.5, 1.1),
          p(HR + 0.12, 10.2, 0),
          [1, 0, 0],
          coping,
        );
        quad(
          out,
          'wall',
          p(HR + 0.12, 10.65, 0),
          p(HR + 0.12, 8.95, 1.1),
          p(HR - 0.35, 8.95, 1.1),
          p(HR - 0.35, 10.65, 0),
          [0, 1.1, k * 1.7],
          coping,
        );
        quad(
          out,
          'wall',
          p(HR - 0.35, 10.65, 0),
          p(HR - 0.35, 8.95, 1.1),
          p(HR - 0.35, 8.5, 1.1),
          p(HR - 0.35, 10.2, 0),
          [-1, 0, 0],
          coping,
        );
        quad(
          out,
          'wall',
          p(HR + 0.12, 10.2, 0),
          p(HR + 0.12, 8.5, 1.1),
          p(HR, 8.5, 1.1),
          p(HR, 10.2, 0),
          [0, -1.1, -k * 1.7],
          coping,
        );
        quad(
          out,
          'wall',
          p(HR + 0.12, 8.95, 1.1),
          p(HR - 0.35, 8.95, 1.1),
          p(HR - 0.35, 8.5, 1.1),
          p(HR + 0.12, 8.5, 1.1),
          [0, 0, k],
          coping,
        );
      }
    }
  }
  flat(
    out,
    'deck',
    [
      [xr, -15.3],
      [HR, -15.3],
      [HR, BACK],
      [xr, BACK],
    ],
    8.6,
    slate,
  );
  // Rear wall over the back range.
  panel(out, 'wall', BB, -HR, -HL, 6.9, EAVE, -BACK, stoneDark);
}

/** Square tower: walls, battlements, pyramid roof and the iron crest on top. */
function tower(
  out,
  { x, z, half, from, top, merlon, n, roofHalf, peak, crestHalf, crestTop, cornice },
  detail,
) {
  const near = detail === 2,
    sides = [0, 90, 180, 270].map((deg) => frame(x, z, deg)),
    par = cornice ? half + 0.45 : half,
    deck = top - 0.7;
  for (const F of sides) {
    panel(out, 'wall', F, -half, half, from, cornice ? top - 1.1 : top, half, stone);
    if (cornice) {
      slab(
        out,
        'wall',
        F,
        [-par - 0.25, par + 0.25],
        [top - 1.1, top - 0.75],
        [half - 0.1, par + 0.25],
        coping,
        'b',
      );
      panel(out, 'wall', F, -par, par, top - 0.75, top, par, stone);
    }
    if (near) {
      panel(out, 'wall', F, -par + 0.35, par - 0.35, deck, top, -(par - 0.35), stoneDark);
      quad(
        out,
        'wall',
        at(F, -par, top, par),
        at(F, par, top, par),
        at(F, par - 0.35, top, par - 0.35),
        at(F, -par + 0.35, top, par - 0.35),
        UP,
        coping,
      );
      merlons(out, F, -par, par - (n > 1 ? 0 : 0), top, merlon, par - 0.35, par, n, ashlar);
      if (!cornice)
        for (let i = 0; i < n - 1; i++)
          panel(
            out,
            'glass',
            F,
            -half + 0.62 + i * ((2 * half - 1.24) / (n - 2)) - 0.14,
            -half + 0.62 + i * ((2 * half - 1.24) / (n - 2)) + 0.14,
            top - 1.5,
            top - 0.95,
            half + 0.05,
            dark,
          );
    }
  }
  if (near)
    flat(
      out,
      'deck',
      [
        [x - par, z - par],
        [x + par, z - par],
        [x + par, z + par],
        [x - par, z + par],
      ],
      deck,
      slate,
    );
  else
    flat(
      out,
      'deck',
      [
        [x - par, z - par],
        [x + par, z - par],
        [x + par, z + par],
        [x - par, z + par],
      ],
      top,
      slate,
    );
  const y0 = near ? deck : top,
    w = roofHalf;
  for (const F of sides)
    quad(
      out,
      'roof',
      at(F, -w, y0, w),
      at(F, w, y0, w),
      at(F, crestHalf, peak, crestHalf),
      at(F, -crestHalf, peak, crestHalf),
      [F.n[0], 0.6, F.n[2]],
      F === sides[2] || F === sides[3] ? greenDark : green,
    );
  flat(
    out,
    'roof',
    [
      [x - crestHalf, z - crestHalf],
      [x + crestHalf, z - crestHalf],
      [x + crestHalf, z + crestHalf],
      [x - crestHalf, z + crestHalf],
    ],
    peak,
    greenDark,
  );
  if (!detail) return;
  for (const F of sides) {
    if (near) {
      for (const h of [peak, crestTop - 0.09])
        slab(
          out,
          'trim',
          F,
          [-crestHalf, crestHalf],
          [h, h + 0.09],
          [crestHalf - 0.05, crestHalf],
          crest,
          '',
        );
      for (let i = 0; i < 6; i++) {
        const s = -crestHalf + (i * 2 * crestHalf) / 6;
        slab(
          out,
          'trim',
          F,
          [s, s + 0.05],
          [peak, crestTop + (i ? 0 : 0.2)],
          [crestHalf - 0.05, crestHalf],
          crest,
          'u',
        );
      }
    } else panel(out, 'trim', F, -crestHalf, crestHalf, peak, crestTop - 0.1, crestHalf, crest);
  }
}
function towers(out, detail) {
  const main = {
    x: -6.65,
    z: -20.45,
    half: 3.5,
    from: detail ? 6.9 : EAVE,
    top: 13.1,
    merlon: 13.7,
    n: 7,
    roofHalf: 2.95,
    peak: 17.45,
    crestHalf: 0.83,
    crestTop: 18.4,
  };
  tower(out, main, detail);
  tower(
    out,
    {
      x: 22,
      z: -19,
      half: 3.05,
      from: 6.9,
      top: 12,
      merlon: 12.4,
      n: 6,
      roofHalf: 2.75,
      peak: 14.74,
      crestHalf: 0.6,
      crestTop: 15.35,
      cornice: true,
    },
    detail,
  );
  tower(
    out,
    {
      x: -35.4,
      z: -19.4,
      half: 2.95,
      from: 6.9,
      top: 12.1,
      merlon: 12.65,
      n: 5,
      roofHalf: 2.45,
      peak: 14.32,
      crestHalf: 0.56,
      crestTop: 14.9,
    },
    detail,
  );
  if (detail < 2) return;
  // Round corner of the middle tower, arched windows, and the flag.
  lathe(
    out,
    'wall',
    [main.x - 3.2, main.z - 3.2],
    [
      [0.95, 6.9],
      [0.95, 13.75],
      [0, 13.75],
    ],
    8,
    stone,
  );
  for (const [F, s, d, h] of [
    [BB, 6.65, 23.95, 8.4],
    [LL, -20.45, 10.15, 9.2],
    [RR, 19, 25.05, 8.9],
  ]) {
    archBand(
      out,
      'wall',
      F,
      { s, half: 0.6, spring: h + 1.1, rise: 0.6, n: 8, foot: h },
      0.3,
      d,
      d + 0.08,
      ashlar,
    );
    shape(out, 'glass', F, archShape(s, 0.6, h, h + 1.1, 0.6, 8), d + 0.04, pane);
    slab(out, 'wall', F, [s - 1, s + 1], [h - 0.2, h], [d, d + 0.18], ashlar, 'b');
  }
  lathe(
    out,
    'trim',
    [main.x, main.z],
    [
      [0.06, 17.4],
      [0.04, 22.4],
    ],
    5,
    steel,
    { cap: true },
  );
  const f = frame(main.x, main.z, 20, 21.2);
  slab(out, 'trim', f, [0.05, 0.45], [0, 1.1], [-0.03, 0.03], white, '');
  slab(out, 'trim', f, [0.45, 1.7], [0, 1.1], [-0.03, 0.03], flagGreen, 'l');
}

/** Round-headed window with its pale stone surround. */
function archWindow(out, F, s, half, sill, spring, d, detail) {
  if (detail === 2) {
    archBand(
      out,
      'wall',
      F,
      { s, half, spring, rise: half, n: 8, foot: sill },
      0.32,
      d,
      d + 0.1,
      ashlar,
    );
    for (const k of [-1, 1])
      slab(
        out,
        'wall',
        F,
        [s + k * (half + 0.28) - 0.24, s + k * (half + 0.28) + 0.24],
        [spring - 0.14, spring + 0.06],
        [d, d + 0.17],
        coping,
        'b',
      );
    slab(
      out,
      'wall',
      F,
      [s - half - 0.5, s + half + 0.5],
      [sill - 0.24, sill],
      [d, d + 0.2],
      coping,
      'b',
    );
    shape(out, 'trim', F, archShape(s, half, sill, spring, half, 8), d + 0.03, frameTint);
    const w = half - 0.1;
    panel(out, 'glass', F, s - w, s - 0.05, sill + 0.08, spring - 0.05, d + 0.06, pane);
    panel(out, 'glass', F, s + 0.05, s + w, sill + 0.08, spring - 0.05, d + 0.06, pane);
    shape(
      out,
      'glass',
      F,
      archShape(s, w, spring + 0.05, spring + 0.06, w - 0.05, 6),
      d + 0.06,
      pane,
    );
  } else shape(out, 'glass', F, archShape(s, half, sill, spring, half, 3), d + 0.08, pane);
}
/** Small window of the middle storey in its sunk field. */
function lowWindow(out, F, s, h0, h1, d, detail, half = 0.55) {
  if (detail === 2) {
    panel(out, 'wall', F, s - half - 0.45, s + half + 0.45, h1, h1 + 0.4, d + 0.05, ashlar);
    panel(out, 'trim', F, s - half, s + half, h0, h1, d + 0.03, frameTint);
    for (const k of [-1, 1])
      panel(
        out,
        'glass',
        F,
        Math.min(s + k * 0.04, s + k * (half - 0.07)),
        Math.max(s + k * 0.04, s + k * (half - 0.07)),
        h0 + 0.07,
        h1 - 0.07,
        d + 0.06,
        pane,
      );
  } else panel(out, 'glass', F, s - half, s + half, h0, h1, d + 0.08, pane);
}

function leftWing(out, detail) {
  const near = detail === 2,
    d = GZ + 0.05;
  panel(out, 'wall', FF, BLOCK, HL, FOOT, WING, d, stone);
  // High block at the far left, its middle a little higher.
  const top = 12.8,
    d2 = -7.1,
    up = near ? 0.7 : 0;
  panel(out, 'wall', FF, LEFT, BLOCK, FOOT, top, d2, stone);
  panel(out, 'wall', RR, -d2, -REAR, detail ? 6.9 : WING, top, BLOCK, stone);
  panel(out, 'wall', RR, -d2, -d, FOOT, detail ? 6.9 : WING, BLOCK, stone);
  panel(out, 'wall', LL, REAR, d2, FOOT, top, -LEFT, stone);
  panel(out, 'wall', BB, -BLOCK, -LEFT, detail ? 5 : FOOT, top, -REAR, stone);
  flat(
    out,
    'deck',
    [
      [LEFT, d2],
      [BLOCK, d2],
      [BLOCK, REAR],
      [LEFT, REAR],
    ],
    top - up,
    slate,
  );
  if (near) {
    slab(out, 'wall', RR, [-d2, -REAR], [top - up, top], [BLOCK - 0.4, BLOCK], stoneDark, 'fu');
    slab(out, 'wall', LL, [REAR, d2], [top - up, top], [-LEFT - 0.4, -LEFT], stoneDark, 'fu');
    slab(out, 'wall', FF, [LEFT, BLOCK], [top - up, top], [d2 - 0.4, d2], stoneDark, 'fu');
    slab(out, 'wall', BB, [-BLOCK, -LEFT], [top - up, top], [-REAR - 0.4, -REAR], stoneDark, 'fu');
  }
  // Middle part of the block, slightly forward and higher.
  const m0 = -82,
    m1 = -66.5,
    d3 = d2 + 0.35;
  slab(out, 'wall', FF, [m0, m1], [FOOT, 13.6], [d2 - 0.5, d3], stone, 'u');
  if (!detail) return;
  const upper = [-55.6, -60.2, -64.4, -69.2, -73, -76.4, -80, -84.6, -88.4, -91.8],
    inMid = (s) => s > m0 && s < m1,
    lower = [-56.4, ...upper.slice(1)];
  for (const s of upper) {
    archWindow(out, FF, s, 0.5, 8.9, 10.3, inMid(s) ? d3 : d2, detail);
    lowWindow(out, FF, s, 5.3, 6.35, inMid(s) ? d3 : d2, detail, 0.45);
  }
  for (const s of lower) archWindow(out, FF, s, 0.45, 2.1, 3.6, inMid(s) ? d3 : d2, detail);
  for (const s of [-26.9, -31.85, -36.15, -39.3, -46.4, -50.3])
    archWindow(out, FF, s, 0.45, 2.15, 3.65, d, detail);
  for (const s of [-26.9, -31.75, -36.2, -42.6, -46.4, -50.3])
    lowWindow(out, FF, s, 5.2, 6.15, d, detail);
  // Large blocked doorway.
  shape(out, 'glass', FF, archShape(-42.7, 0.85, 3, 3.1, 0.85, near ? 8 : 4), d + 0.05, dark);
  panel(out, 'trim', FF, -43.55, -41.85, 0, 3, d + 0.05, gray2);
  if (near)
    archBand(
      out,
      'wall',
      FF,
      { s: -42.7, half: 0.85, spring: 3.1, rise: 0.85, n: 8, foot: 0 },
      0.45,
      d,
      d + 0.1,
      ashlar,
    );
  // Strings, cornice and the pilasters between the parts.
  const bands = near
    ? [
        [4.6, 4.78, 0.08],
        [7.75, 8, 0.16],
        [WING - 0.15, WING, 0.12],
      ]
    : [[7.75, 8, 0.1]];
  for (const [a, b, p] of bands)
    slab(out, 'wall', FF, [BLOCK, HL], [a, b], [d, d + p], coping, 'bl');
  if (near) {
    for (const s of [-33.6, -38])
      slab(out, 'wall', FF, [s - 0.45, s + 0.45], [FOOT, WING], [d, d + 0.2], stone, 'bu');
    for (const [a, b, e] of [
      [LEFT, m0, d2],
      [m0, m1, d3],
      [m1, BLOCK, d2],
    ])
      for (const [h0, h1, p] of [
        [7.2, 7.4, 0.08],
        [11.7, 11.95, 0.14],
      ])
        slab(out, 'wall', FF, [a, b], [h0, h1], [e, e + p], coping, 'b');
    // Small windows toward the track, over the platform roof.
    for (let i = 0; i < 11; i++)
      for (const h of [7, 9.8]) lowWindow(out, BB, 56 + i * 3.5, h, h + 1.2, -REAR, detail, 0.5);
    // Roof hut with a green vault.
    prism(
      out,
      'trim',
      [
        [-47.5, -13],
        [-44, -13],
        [-44, -16],
        [-47.5, -16],
      ],
      7.9,
      10,
      redPaint,
      { top: false },
    );
    for (const k of [-1, 1])
      quad(
        out,
        'roof',
        [-45.75, 10.7, -12.8],
        [-45.75, 10.7, -16.2],
        [-45.75 + k * 2, 9.9, -16.2],
        [-45.75 + k * 2, 9.9, -12.8],
        [k * 0.4, 1, 0],
        green,
      );
    for (const [z, n] of [
      [-12.9, 1],
      [-16.1, -1],
    ])
      tri(out, 'trim', [-47.6, 9.95, z], [-43.9, 9.95, z], [-45.75, 10.65, z], [0, 0, n], redPaint);
    for (const k of [-1, 1])
      quad(
        out,
        'roof',
        [-45.75, 10.65, -12.8],
        [-45.75, 10.65, -16.2],
        [-45.75 + k * 2, 9.85, -16.2],
        [-45.75 + k * 2, 9.85, -12.8],
        [-k * 0.4, -1, 0],
        greenDark,
      );
    for (const k of [-1, 1]) {
      for (const [z, n] of [
        [-12.8, 1],
        [-16.2, -1],
      ])
        quad(
          out,
          'roof',
          [-45.75, 10.7, z],
          [-45.75 + k * 2, 9.9, z],
          [-45.75 + k * 2, 9.85, z],
          [-45.75, 10.65, z],
          [0, 0, n],
          greenDark,
        );
      quad(
        out,
        'roof',
        [-45.75 + k * 2, 9.9, -12.8],
        [-45.75 + k * 2, 9.9, -16.2],
        [-45.75 + k * 2, 9.85, -16.2],
        [-45.75 + k * 2, 9.85, -12.8],
        [k, 0, 0],
        greenDark,
      );
    }
  }
}

/** Low range between hall and platform, with arches to the platform and a pierced parapet. */
function backRange(out, detail) {
  const near = detail === 2,
    d = -REAR,
    top = 8.2,
    list = Array.from({ length: 23 }, (_, i) => -(-51.5 + i * 3.7));
  if (!detail) {
    flat(
      out,
      'deck',
      [
        [BLOCK, GZ],
        [HL, GZ],
        [HL, BACK],
        [BLOCK, BACK],
      ],
      WING,
      slate,
    );
    flat(
      out,
      'deck',
      [
        [BLOCK, BACK],
        [RIGHT, BACK],
        [RIGHT, REAR],
        [BLOCK, REAR],
      ],
      WING,
      slate,
    );
    panel(out, 'wall', BB, -RIGHT, -BLOCK, FOOT, WING, d, stone);
    panel(out, 'wall', RR, -BACK, d, FOOT, WING, RIGHT, stone);
    panel(out, 'wall', FF, HR, RIGHT, FOOT, WING, BACK, stone);
    return;
  }
  flat(
    out,
    'deck',
    [
      [BLOCK, GZ - 0.4],
      [HL, GZ - 0.4],
      [HL, BACK],
      [BLOCK, BACK],
    ],
    7.9,
    slate,
  );
  panel(out, 'wall', BB, -HL, -BLOCK, 7.9, WING, -GZ + 0.4, stoneDark);
  flat(
    out,
    'wall',
    [
      [BLOCK, GZ + 0.05],
      [HL, GZ + 0.05],
      [HL, GZ - 0.4],
      [BLOCK, GZ - 0.4],
    ],
    WING,
    coping,
  );
  panel(out, 'wall', RR, -GZ, -BACK, 7.8, 8.6, HL, stone);
  panel(out, 'wall', LL, BACK, GZ - 0.4, 7.8, 8.7, -HL, stone);
  panel(out, 'wall', BB, -HL, -BLOCK, 6.9, 7.9, -BACK, stoneDark);
  flat(
    out,
    'deck',
    [
      [BLOCK, BACK],
      [RIGHT, BACK],
      [RIGHT, REAR + 0.4],
      [BLOCK, REAR + 0.4],
    ],
    6.9,
    slate,
  );
  const arches = list.map((s) => ({
    s,
    half: 1.2,
    sill: 0.12,
    spring: 2.3,
    rise: 1.2,
    n: near ? 6 : 3,
    depth: 0.5,
    back: ['trim', dark],
    side: ['trim', plaster],
    open: true,
  }));
  wall(out, 'trim', BB, -RIGHT, -BLOCK, 0.12, 5, d, plaster, arches);
  panel(out, 'base', BB, -RIGHT, -LEFT, FOOT, 0.12, d, ashlar);
  panel(out, 'trim', BB, -BLOCK, -LEFT, 0.12, 5, d, plaster);
  panel(out, 'wall', BB, -RIGHT, -BLOCK, 5, top, d, stone);
  panel(out, 'wall', FF, BLOCK, RIGHT, 6.9, top, REAR + 0.4, stoneDark);
  flat(
    out,
    'wall',
    [
      [BLOCK, REAR],
      [RIGHT, REAR],
      [RIGHT, REAR + 0.4],
      [BLOCK, REAR + 0.4],
    ],
    top,
    coping,
  );
  panel(out, 'wall', RR, -BACK, d, FOOT, 6.9, RIGHT, stone);
  panel(out, 'wall', RR, d - 0.4, d, 6.9, top, RIGHT, stone);
  panel(out, 'wall', FF, HR, RIGHT, 5.1, 6.9, BACK, stoneDark);
  if (near) {
    slab(out, 'wall', BB, [-RIGHT, -BLOCK], [7.75, top], [d, d + 0.18], coping, 'b');
    slab(out, 'wall', BB, [-RIGHT, -BLOCK], [6.55, 6.8], [d, d + 0.14], coping, 'b');
    for (let i = 0; i < 60; i++)
      panel(
        out,
        'glass',
        BB,
        -RIGHT + 0.5 + i * 1.43,
        -RIGHT + 1.25 + i * 1.43,
        6.95,
        7.65,
        d + 0.04,
        dark,
      );
    archBand(
      out,
      'wall',
      BB,
      { s: 6.65, half: 1.5, spring: top, rise: 0.75, n: 8, foot: top },
      0.4,
      d - 0.4,
      d + 0.2,
      coping,
    );
    shape(out, 'wall', BB, archShape(6.65, 1.55, top, top, 0.8, 8), d, ashlar);
    shape(out, 'wall', FF, archShape(-6.65, 1.9, top, top, 1.15, 8), REAR + 0.4, ashlar);
  }
}

/** Roof over the platform: a short drop to the track, a valley over the posts and a rise to the wall. */
function platformRoof(out, detail) {
  const x0 = -84,
    x1 = 84,
    line = detail
      ? [
          [-39.6, 4.5],
          [-38.6, 5.6],
          [-33.7, 4.75],
          [REAR, 5.4],
        ]
      : [
          [-39.6, 4.7],
          [REAR, 5.4],
        ];
  for (let i = 0; i + 1 < line.length; i++) {
    const [a, b] = [line[i], line[i + 1]],
      n = [0, b[0] - a[0], a[1] - b[1]];
    quad(
      out,
      'roof',
      [x0, a[1], a[0]],
      [x1, a[1], a[0]],
      [x1, b[1], b[0]],
      [x0, b[1], b[0]],
      n,
      i ? gray : gray2,
    );
    quad(
      out,
      'roof',
      [x0, a[1] - 0.1, a[0]],
      [x1, a[1] - 0.1, a[0]],
      [x1, b[1] - 0.1, b[0]],
      [x0, b[1] - 0.1, b[0]],
      neg(n),
      gray2,
    );
    if (detail)
      for (const [x, k] of [
        [x0, -1],
        [x1, 1],
      ]) {
        const q = x - k * 0.06,
          [la, lb] = [a[1] - (i > 1 ? 1 : i ? 0.35 : 0.1), b[1] - (i ? 1 : 0.35)],
          ring = [
            [a[0], a[1] + 0.05],
            [b[0], b[1] + 0.05],
            [b[0], lb],
            [a[0], la],
          ],
          p = (w, [v, y]) => [w, y, v];
        for (const [w, m] of [
          [x, k],
          [q, -k],
        ])
          quad(out, 'trim', ...ring.map((v) => p(w, v)), [m, 0, 0], white);
        for (const [u, v, m] of [
          [0, 1, [0, 1, 0]],
          [1, 2, [0, 0, 1]],
          [2, 3, [0, -1, 0]],
          [3, 0, [0, 0, -1]],
        ])
          quad(out, 'trim', p(x, ring[u]), p(x, ring[v]), p(q, ring[v]), p(q, ring[u]), m, white);
      }
  }
  if (!detail) return;
  panel(out, 'roof', BB, -x1, -x0, 4.4, 4.5, 39.6, gray2);
  panel(out, 'roof', FF, RIGHT, 37.9, 5.3, 5.4, REAR, gray2);
  const n = detail === 2 ? 22 : 11;
  for (let i = 0; i <= n; i++) {
    const x = x0 + 1 + (i * (x1 - x0 - 2)) / n;
    slab(out, 'trim', frame(x, -33.7, 0), [-0.16, 0.16], [FOOT, 4.7], [-0.22, 0.22], steel, 'tu');
    if (detail === 2)
      for (const [z, y] of [
        [-38.4, 5.4],
        [-30, 5.25],
      ]) {
        const p = (w, h, v) => [w, h, v];
        for (const [w, m] of [
          [x, 1],
          [x - 0.05, -1],
        ])
          quad(
            out,
            'trim',
            p(w, 3.6, -33.7),
            p(w, 3.9, -33.7),
            p(w, y, z),
            p(w, y - 0.25, z),
            [m, 0, 0],
            steel,
          );
        for (const [h, e, m] of [
          [3.6, y - 0.25, -1],
          [3.9, y, 1],
        ])
          quad(
            out,
            'trim',
            p(x, h, -33.7),
            p(x - 0.05, h, -33.7),
            p(x - 0.05, e, z),
            p(x, e, z),
            [0, m, 0],
            steel,
          );
      }
  }
}

/** One-storey wing, the covered drive and the newer reservation office on the right. */
function rightWing(out, detail) {
  const near = detail === 2,
    z = -6.95,
    top = 5.7;
  panel(out, 'wall', FF, HR, RIGHT, FOOT, top, z, stoneDark);
  panel(out, 'wall', RR, -z, -BACK, FOOT, top, RIGHT, stoneDark);
  panel(out, 'wall', LL, GZ, z, FOOT, top, -HR, stoneDark);
  flat(
    out,
    'deck',
    [
      [HR, z],
      [RIGHT, z],
      [RIGHT, BACK],
      [HR, BACK],
    ],
    near ? 5.1 : top,
    slate,
  );
  if (near) {
    slab(out, 'wall', FF, [HR, RIGHT], [5.1, top], [z - 0.4, z], stoneDark, 'fu');
    slab(out, 'wall', RR, [-z, -BACK], [5.1, top], [RIGHT - 0.4, RIGHT], stoneDark, 'fu');
    slab(out, 'wall', FF, [HR, RIGHT], [2.95, 3.2], [z, z + 0.12], ashlar, 'b');
    for (const s of [26.6, 30.4]) panel(out, 'glass', FF, s - 1, s + 1, 0.2, 2.9, z + 0.05, dark);
  }
  // Covered drive.
  const p0 = RIGHT,
    p1 = 37.9;
  slab(out, 'trim', FF, [p0, p1], [4, 4.5], [REAR, -11.9], flagGreen, 'blr');
  if (detail) panel(out, 'trim', FF, p0, p1, FOOT, 4, -19, dark);
  else panel(out, 'trim', FF, p0, p1, FOOT, 4, -12.5, dark);
  if (detail) panel(out, 'wall', LL, REAR, BACK, FOOT, 4, -p1 - 0.05, yellow2);
  panel(out, 'trim', BB, -p1, -p0, FOOT, 4.5, -REAR, dark);
  // Reservation office of yellow stone: three parts, a stepped parapet and an arched porch.
  const parts = [
    [p1, 52.3, -7, 8.9],
    [52.3, 67.1, -7.45, 8.3],
    [67.1, 85, -7.75, 8.7],
  ];
  const box = (x0, x1, z0, y) => {
    panel(out, 'wall', FF, x0, x1, FOOT, y, z0, yellow);
    flat(
      out,
      'deck',
      [
        [x0, z0],
        [x1, z0],
        [x1, REAR],
        [x0, REAR],
      ],
      y - (near ? 0.45 : 0),
      slate,
    );
    if (near) {
      slab(out, 'wall', FF, [x0, x1], [y - 0.45, y], [z0 - 0.3, z0], yellow2, 'fu');
      slab(out, 'wall', BB, [-x1, -x0], [y - 0.45, y], [-REAR - 0.3, -REAR], yellow2, 'fu');
    }
    panel(out, 'wall', BB, -x1, -x0, FOOT, y, -REAR, yellow2);
  };
  parts.forEach(([a, b, zz, y]) => box(a, b, zz, y));
  const step = (x, zz0, y0, y1, k, zf) =>
    panel(
      out,
      'wall',
      k > 0 ? RR : LL,
      ...(k > 0 ? [-zf, -zz0] : [zz0, zf]),
      y0,
      y1,
      k * x,
      yellow2,
    );
  step(p1, REAR, FOOT, 8.9, -1, -7);
  step(85, REAR, FOOT, 8.7, 1, -7.75);
  step(52.3, REAR, 7.8, 8.9, 1, -7.45);
  step(67.1, REAR, 7.8, 8.7, -1, -7.75);
  step(52.3, -7.45, FOOT, 8.9, 1, -7);
  step(67.1, -7.75, FOOT, 8.3, 1, -7.45);
  if (near) {
    for (const [x, k] of [
      [p1, -1],
      [85, 1],
      [52.3, 1],
      [67.1, -1],
    ]) {
      const y = x === p1 || x === 52.3 ? 8.9 : 8.7,
        zf = x === p1 || x === 52.3 ? -7 : -7.75;
      slab(
        out,
        'wall',
        k > 0 ? RR : LL,
        k > 0 ? [-zf, -REAR] : [REAR, zf],
        [y - 0.45, y],
        [k * x - 0.3, k * x],
        yellow2,
        'fu',
      );
    }
  }
  slab(out, 'wall', FF, [56.5, 63], [8.2, 9], [-7.8, -7.45], yellow, 'u');
  slab(out, 'wall', FF, [66, 67.6], [8, 10.2], [-11.2, -9.6], yellow2, 'u');
  // Porch.
  const q0 = 54.6,
    q1 = 66.2,
    zq = -4.9,
    arch3 = {
      s: 61.6,
      half: 2.3,
      sill: 0.9,
      spring: 3.1,
      rise: 1.2,
      n: near ? 8 : 4,
      depth: 1.8,
      back: ['trim', plaster],
      side: ['trim', plaster],
    };
  if (detail) wall(out, 'wall', FF, q0, q1, 0, 4.9, zq, yellow, [arch3]);
  else panel(out, 'wall', FF, q0, q1, 0, 4.9, zq, yellow);
  panel(out, 'base', FF, q0, q1, FOOT, 0, zq, white);
  panel(out, 'wall', LL, -7.45, zq, FOOT, 4.9, -q0, yellow2);
  panel(out, 'wall', RR, -zq, 7.45, FOOT, 4.9, q1, yellow2);
  flat(
    out,
    'deck',
    [
      [q0, zq],
      [q1, zq],
      [q1, -7.45],
      [q0, -7.45],
    ],
    4.9,
    slate,
  );
  if (!detail) return;
  panel(out, 'glass', FF, 60.9, 62.3, 0.9, 3, zq - 1.72, dark);
  const steps = near ? 5 : 1;
  for (let i = 0; i < steps; i++)
    slab(
      out,
      'base',
      FF,
      [58.6 + i * 0.1, 64.6 - i * 0.1],
      [i ? (i * 0.9) / steps : FOOT, ((i + 1) * 0.9) / steps],
      [zq, zq + 1.9 - i * 0.36],
      slate,
      'bu',
    );
  if (near) {
    archBand(out, 'wall', FF, { ...arch3, foot: 0.9 }, 0.35, zq, zq + 0.07, yellow2);
    for (const [a, b, zz] of [
      [p1, 52.3, -7],
      [52.3, q0, -7.45],
      [q1, 67.1, -7.45],
      [67.1, 85, -7.75],
    ])
      slab(
        out,
        'base',
        FF,
        [a === p1 ? a - 0.05 : a, b],
        [FOOT, 0.9],
        [zz, zz + 0.05],
        white,
        'bu',
      );
    slab(out, 'base', LL, [REAR, -7], [FOOT, 0.9], [-p1, -p1 + 0.05], white, 'bur');
  }
  for (const s of [53.2, 55.6, 64.8, 66.7]) lowWindow(out, FF, s, 5.7, 7.1, -7.45, detail, 0.55);
  for (const s of [72, 80]) lowWindow(out, FF, s, 5.7, 7.1, -7.75, detail, 0.6);
  for (const s of [-9.5, -13, -17, -21])
    for (const h of [2, 5.6]) lowWindow(out, LL, s, h, h + 1.4, -p1, detail, 0.55);
  if (near)
    for (let i = 0; i < 12; i++) lowWindow(out, BB, -83 + i * 3.8, 6.2, 7.3, -REAR, detail, 0.6);
}

function build(out, detail) {
  arcade(out, detail);
  hall(out, detail);
  towers(out, detail);
  leftWing(out, detail);
  backRange(out, detail);
  platformRoof(out, detail);
  rightWing(out, detail);
}
/** The far level is drawn without textures: each tint is multiplied by the mean tone of the surface that stands there near by. */
const PLAIN_TONE = {
  wall: [0.69, 0.66, 0.6],
  roof: [0.68, 0.71, 0.71],
  deck: [0.71, 0.71, 0.68],
  base: [0.71, 0.71, 0.68],
};
const plain = (out) => ({
  addTriangle: (slot, ref, points, normal, uv, tint) =>
    out.addTriangle(
      slot,
      ref,
      points,
      normal,
      uv,
      PLAIN_TONE[slot] ? tint.map((v, i) => v * PLAIN_TONE[slot][i]) : tint,
    ),
});
export const buildSkyline = (out) => build(plain(out), 0);
export const buildDistrict = (out) => build(out, 1);
export const buildMaster = (out) => build(out, 2);
