/**
 * Kanpur Memorial Church (All Souls): red brick with buff stone. A nave of 35 m with aisles, a transept,
 * a round choir with a gallery of small arches, a square bell tower of 36 m beside it, and stone lanterns
 * with pyramid caps on every corner.
 *
 * Model axes: +Z the west front with the rose window, +X south (the side of the tower), y 0 the lawn.
 * The nave follows OpenStreetMap way 1033117407. Heights and the tower come from cameras solved together
 * on three open photographs from the northeast and the southwest.
 */
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';

export const surfaces = {
  brick: { graph: 'brick_flemish', slot: 'wall', roughness: 0.9, metallic: 0 },
  stone: { graph: 'stone_sandstone', slot: 'trim', roughness: 0.88, metallic: 0 },
  base: { graph: 'stone_ashlar', slot: 'foundation', roughness: 0.92, metallic: 0 },
  roof: { graph: 'metal_painted', slot: 'roof', roughness: 0.66, metallic: 0 },
  glass: {
    localRef: 'palette:#ffffff',
    name: 'Dark opening',
    slot: 'window',
    roughness: 0.4,
    metallic: 0,
  },
};

const brick = rgb('b26852'),
  brickDark = rgb('93503f'),
  brickFar = rgb('b16f57'),
  buff = rgb('c4a67e'),
  pale = rgb('d2b78c'),
  grey = rgb('a9927a'),
  ochre = rgb('c6a76a'),
  clay = rgb('b89c7b'),
  honey = rgb('c8aa72'),
  plinthTint = rgb('b59a78'),
  sheet = rgb('9c5a53'),
  sheetEdge = rgb('7d4640'),
  spireTint = rgb('d3c8ae'),
  infill = rgb('cfc68f'),
  pane = rgb('666a68'),
  paneFar = rgb('7f7468'),
  galleryFar = rgb('927c60'),
  dark = rgb('38302c'),
  door = rgb('4b3a30'),
  iron = rgb('57696c'),
  cream = rgb('e0d9bd');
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
const BASE = -3.4, // foot of the walls in the ground
  FOOT = 0.8, // top of the stone foot
  AX = 9, // outer faces of the aisles
  NX = 4.9, // clerestory
  TX = 11.9, // ends of the transept
  CX = 5.7, // choir
  WEST = 24.1,
  EAST = -11.1, // east gable of the nave
  T0 = -10.7,
  T1 = -0.6,
  TM = (T0 + T1) / 2,
  ZC = -19; // middle of the round choir end
const sideOf = (m, x) => frame(m * x, 0, m * 90);
/** Stretch of a side wall between two z values. */
const span = (m, z0, z1, more = 0) => (m > 0 ? [-z1 - more, -z0 + more] : [z0 - more, z1 + more]);
const zAt = (m, z) => -m * z;
const add = (a, b) => a.map((v, i) => v + b[i]);
/** Convex field in a wall plane. */
function face(out, slot, F, points, d, tint) {
  const p = points.map(([s, h]) => at(F, s, h, d));
  for (let i = 1; i + 1 < p.length; i++) tri(out, slot, p[0], p[i], p[i + 1], F.n, tint);
}
/** Stone course on a wall. */
function band(out, F, [s0, s1], y0, y1, detail, d = 0.07, tint = buff) {
  if (detail > 1 && d > 0.05) slab(out, 'stone', F, [s0, s1], [y0, y1], [0, d], tint, 'blr');
  else panel(out, 'stone', F, s0, s1, y0, y1, Math.min(d, 0.07), tint);
}
function foot(out, F, [s0, s1], detail, d = 0.18) {
  slab(
    out,
    'base',
    F,
    [s0 - d, s1 + d],
    [BASE, FOOT],
    [0, d],
    plinthTint,
    detail > 1 ? 'blru' : 'blru',
  );
}
/** Row of small stone brackets under an eave. */
function corbels(out, F, [s0, s1], y0, y1, detail, step = 0.72, d = 0.2) {
  if (!detail) return;
  if (detail < 2) return panel(out, 'stone', F, s0, s1, y0 + 0.1, y1, 0.05, grey);
  const n = Math.max(1, Math.round((s1 - s0) / step)),
    k = (s1 - s0) / n;
  for (let i = 0; i < n; i++) {
    const s = s0 + (i + 0.5) * k;
    slab(out, 'stone', F, [s - k * 0.24, s + k * 0.24], [y0, y1], [-0.01, d], buff, 'bt');
  }
}
/** Pointed or round light: dark field and a raised stone arch around it. */
function light(
  out,
  F,
  s,
  half,
  y0,
  y1,
  detail,
  { w = 0.13, d = 0.13, round = false, tint = pane, lift = 0.02 } = {},
) {
  if (!detail) return panel(out, 'glass', F, s - half, s + half, y0, y1 - half * 0.5, 0.09, tint);
  const rise = round ? half : half * 1.4,
    o = {
      s,
      half,
      sill: y0,
      spring: y1 - rise,
      rise,
      n: detail > 1 ? (round ? 6 : 4) : 2,
      pointed: !round,
    },
    top = arch(half, o.spring, rise, o.n, o.pointed)
      .map(([x, h]) => [s + x, h])
      .reverse();
  face(out, 'glass', F, [[s - half, y0], [s + half, y0], ...top], detail > 1 ? lift : 0.09, tint);
  if (detail > 1 && w) archBand(out, 'stone', F, o, w, 0, d, buff);
}
/** Two pointed lights side by side. */
function pair(out, F, s, y0, y1, detail, half = 0.36) {
  const c = half + 0.1;
  if (!detail)
    return panel(out, 'glass', F, s - c - half, s + c + half, y0, y1 - 0.2, 0.05, paneFar);
  if (detail < 2)
    panel(
      out,
      'stone',
      F,
      s - c - half - 0.12,
      s + c + half + 0.12,
      y0 - 0.05,
      y1 + 0.05,
      0.05,
      grey,
    );
  for (const k of [-1, 1]) light(out, F, s + k * c, half, y0, y1, detail);
}
/** Cross-shaped slit. */
function slit(out, F, s, y, detail) {
  if (!detail) return;
  if (detail > 1) panel(out, 'stone', F, s - 0.3, s + 0.3, y - 0.65, y + 0.6, 0.02, grey);
  panel(out, 'glass', F, s - 0.08, s + 0.08, y - 0.5, y + 0.45, 0.05, dark);
  if (detail > 1) panel(out, 'glass', F, s - 0.2, s + 0.2, y + 0.08, y + 0.24, 0.06, dark);
}
function disc(out, slot, F, s, y, r, d, tint, n = 8) {
  const p = (i) =>
    at(
      F,
      s + r * Math.sin(((i + 0.5) * 2 * Math.PI) / n),
      y + r * Math.cos(((i + 0.5) * 2 * Math.PI) / n),
      d,
    );
  for (let i = 1; i + 1 < n; i++) tri(out, slot, p(0), p(i), p(i + 1), F.n, tint);
}
/** Flat stone ring standing out of a wall. */
function ring(out, F, y, r0, r1, d, n, tint, s = 0) {
  const p = (i, r, e) =>
    at(F, s + r * Math.sin((i * 2 * Math.PI) / n), y + r * Math.cos((i * 2 * Math.PI) / n), e);
  for (let i = 0; i < n; i++) {
    const a = ((i + 0.5) * 2 * Math.PI) / n,
      o = add(
        F.s.map((v) => v * Math.sin(a)),
        [0, Math.cos(a), 0],
      );
    quad(out, 'stone', p(i, r0, d), p(i + 1, r0, d), p(i + 1, r1, d), p(i, r1, d), F.n, tint);
    quad(out, 'stone', p(i, r1, 0), p(i + 1, r1, 0), p(i + 1, r1, d), p(i, r1, d), o, tint);
    if (r0)
      quad(out, 'stone', p(i, r0, 0), p(i + 1, r0, 0), p(i + 1, r0, d), p(i, r0, d), neg(o), tint);
  }
}
/** Stone slab along a sloping wall top from [s, y] to [s, y]. */
function coping(out, F, a, b, [d0, d1], thick, detail) {
  const up = [a[1] < b[1] ? a : b, a[1] < b[1] ? b : a],
    n = add(
      F.s.map((v) => v * (up[0][0] < up[1][0] ? -1 : 1) * Math.abs(up[1][1] - up[0][1])),
      [0, Math.abs(b[0] - a[0]), 0],
    ),
    p = (q, t, d) => at(F, q[0], q[1] + t, d);
  quad(out, 'stone', p(a, 0, d1), p(b, 0, d1), p(b, thick, d1), p(a, thick, d1), F.n, pale);
  quad(out, 'stone', p(a, thick, d0), p(b, thick, d0), p(b, thick, d1), p(a, thick, d1), n, pale);
  // the rear goes down into the roof behind it
  quad(
    out,
    'stone',
    p(a, -0.5, d0),
    p(b, -0.5, d0),
    p(b, thick, d0),
    p(a, thick, d0),
    neg(F.n),
    buff,
  );
  if (detail < 1) return;
  quad(out, 'stone', p(a, 0, d0), p(b, 0, d0), p(b, 0, d1), p(a, 0, d1), neg(n), grey);
  const low = up[0],
    o = F.s.map((v) => v * (up[0][0] < up[1][0] ? -1 : 1));
  quad(out, 'stone', p(low, 0, d0), p(low, 0, d1), p(low, thick, d1), p(low, thick, d0), o, buff);
}
/** Blind arches that climb under a gable. */
function climbing(out, F, top, slope, n, step, detail, mid = 0) {
  for (let i = -n; i <= n; i++) {
    const s = mid + i * step,
      y = top - Math.abs(i * step) * slope;
    if (detail < 2) {
      if (detail) panel(out, 'stone', F, s - 0.22, s + 0.22, y - 0.5, y + 0.06, 0.05, grey);
      continue;
    }
    panel(out, 'brick', F, s - 0.17, s + 0.17, y - 0.62, y, 0.02, brickDark);
    const h = [
        [s - 0.31, y - 0.2],
        [s - 0.2, y + 0.08],
        [s + 0.2, y + 0.08],
        [s + 0.31, y - 0.2],
      ],
      q = [
        [s - 0.17, y - 0.2],
        [s - 0.1, y - 0.05],
        [s + 0.1, y - 0.05],
        [s + 0.17, y - 0.2],
      ];
    for (let j = 0; j < 3; j++) {
      quad(
        out,
        'stone',
        at(F, ...h[j], 0.12),
        at(F, ...h[j + 1], 0.12),
        at(F, ...q[j + 1], 0.12),
        at(F, ...q[j], 0.12),
        F.n,
        pale,
      );
      quad(
        out,
        'stone',
        at(F, ...h[j], 0),
        at(F, ...h[j + 1], 0),
        at(F, ...h[j + 1], 0.12),
        at(F, ...h[j], 0.12),
        add(
          F.s.map((v) => v * (j - 1)),
          [0, 0.6, 0],
        ),
        buff,
      );
    }
    for (const k of [-1, 1])
      slab(
        out,
        'stone',
        F,
        [s + k * 0.24 - 0.07, s + k * 0.24 + 0.07],
        [y - 0.66, y - 0.2],
        [0, 0.12],
        pale,
        'bt',
      );
  }
}
/** Square corner pier of coursed stone. */
const COURSES = [buff, clay, pale, buff, honey, clay, buff, pale];
function pier(out, x, z, w, y1, detail) {
  const h = w / 2;
  if (!detail) return prism(out, 'stone', square(x, z, h), BASE, y1 + 0.1, buff, { top: false });
  prism(out, 'base', square(x, z, h + 0.16), BASE, FOOT + 0.1, plinthTint);
  const n = detail > 1 ? Math.round((y1 - FOOT) / 1.25) : 1;
  for (let i = 0; i < n; i++) {
    const y = (k) => FOOT + 0.05 + ((y1 - FOOT - 0.05) * k) / n;
    prism(
      out,
      'stone',
      square(x, z, h),
      y(i),
      y(i + 1),
      detail > 1 ? COURSES[(i * 3 + Math.round(Math.abs(x + z))) % 8] : buff,
      { top: false },
    );
  }
}
const square = (x, z, h) => [
  [x + h, z + h],
  [x - h, z + h],
  [x - h, z - h],
  [x + h, z - h],
];
const box4 = (out, slot, x, z, levels, tint) =>
  lathe(
    out,
    slot,
    [x, z],
    levels.map(([h, y]) => [h * Math.SQRT2, y]),
    4,
    tint,
  );
/** Lantern of a corner pier: stepped cap, four small columns, arched head, stone pyramid. */
function lantern(out, x, z, w, y, detail, k = 1) {
  const h = w / 2,
    b = h * 0.8,
    c = 0.9 * k + y,
    e = 1.72 * k + y,
    g = 2.55 * k + y,
    t = 4.4 * k + y;
  if (!detail) {
    box4(
      out,
      'stone',
      x,
      z,
      [
        [h, y],
        [b, g],
        [0, t],
      ],
      buff,
    );
    return;
  }
  box4(
    out,
    'stone',
    x,
    z,
    detail > 1
      ? [
          [h - 0.02, y - 0.3],
          [h + 0.26, y - 0.02],
          [h + 0.26, y + 0.12],
          [b + 0.08, y + 0.55 * k],
          [b + 0.08, c],
          [0.02, c + 0.01],
        ]
      : [
          [h + 0.24, y - 0.2],
          [h + 0.24, y + 0.12],
          [b, c],
          [0.02, c + 0.01],
        ],
    buff,
  );
  const r = 0.115 * k,
    o = b - r;
  for (const [i, j] of [
    [1, 1],
    [1, -1],
    [-1, -1],
    [-1, 1],
  ])
    lathe(
      out,
      'stone',
      [x + i * o, z + j * o],
      [
        [r * 1.35, c - 0.02],
        [r * 1.35, e + 0.03],
      ],
      detail > 1 ? 4 : 3,
      pale,
    );
  if (detail > 1)
    for (let q = 0; q < 4; q++)
      wall(out, 'stone', frame(x, z, q * 90), -b, b, e, g, b, pale, [
        {
          s: 0,
          half: b * 0.58,
          sill: e,
          spring: e + 0.08,
          rise: 0.5 * k,
          n: 2,
          pointed: true,
          depth: 0.15,
          open: true,
        },
      ]);
  else prism(out, 'stone', square(x, z, b), e + 0.25, g, pale, { top: false });
  flat(out, 'stone', square(x, z, b), detail > 1 ? g - 0.04 : e + 0.25, grey, false);
  box4(
    out,
    'stone',
    x,
    z,
    detail > 1
      ? [
          [b, g - 0.02],
          [b + 0.11, g],
          [b + 0.11, g + 0.07],
          [0.06, t],
        ]
      : [
          [b, g - 0.02],
          [b + 0.11, g],
          [0.03, t],
        ],
    buff,
  );
  if (detail > 1) finial(out, x, z, t - 0.05, 0.42 * k);
}
/** Small iron cross. */
function finial(out, x, z, y, h) {
  lathe(
    out,
    'glass',
    [x, z],
    [
      [0.035, y],
      [0.03, y + h],
    ],
    3,
    iron,
  );
  slab(
    out,
    'glass',
    frame(x, z, 0),
    [-h * 0.3, h * 0.3],
    [y + h * 0.62, y + h * 0.74],
    [-0.02, 0.02],
    iron,
    'lrtu',
  );
}
/** Pitched roof sheet with a visible edge at the eave. */
function sheetRoof(out, a, b, c, d, look3, edge) {
  // a, b along the eave, c, d along the ridge
  quad(out, 'roof', a, b, c, d, look3, sheet);
  if (edge)
    quad(out, 'roof', a, b, [b[0], b[1] - 0.18, b[2]], [a[0], a[1] - 0.18, a[2]], edge, sheetEdge);
}

// ---------------------------------------------------------------- nave, aisles, west front

const BAYS = [
  [16.2, 22.85],
  [8, 15.15],
  [-0.2, 6.95],
];
function aisle(out, m, detail) {
  const F = sideOf(m, AX),
    all = span(m, T1, WEST);
  panel(out, 'brick', F, ...all, 0.5, 10.5, 0, detail ? brick : brickFar);
  foot(out, F, span(m, T1 + 0.4, WEST - 0.4), detail);
  band(out, F, all, 2.5, 2.72, detail, 0.1, grey);
  band(out, F, all, 6.28, 6.5, detail, 0.12, grey);
  if (detail) for (const y of [3.95, 5]) band(out, F, all, y, y + 0.32, detail, 0.03, grey);
  // cornice
  slab(out, 'stone', F, all, [10.45, 10.85], [-0.1, 0.32], buff, 'blrt');
  corbels(out, F, span(m, T1 + 0.3, 22.8), 9.95, 10.45, detail);
  const [x0, x1] = [m * (AX + 0.42), m * (NX - 0.1)];
  sheetRoof(
    out,
    [x0, 10.88, T1 - 0.3],
    [x0, 10.88, WEST - 0.2],
    [x1, 12.85, WEST - 0.2],
    [x1, 12.85, T1 - 0.3],
    [m * 0.4, 1, 0],
    [m, 0, 0],
  );
  for (const [z0, z1] of BAYS) {
    const mid = (z0 + z1) / 2,
      w = (z1 - z0) / 3;
    for (const k of [-1, 0, 1]) {
      pair(out, F, zAt(m, mid + k * w), 6.6, 8.95, detail);
      slit(out, F, zAt(m, mid + k * w), 3.7, detail);
    }
    if (z0 < 10) {
      const s = zAt(m, mid);
      if (detail > 1) slab(out, 'stone', F, [s - 0.5, s + 0.5], [0.95, 2.1], [0, 0.1], buff, 'b');
      panel(out, 'glass', F, s - 0.3, s + 0.3, 1.1, 1.95, detail > 1 ? 0.12 : 0.06, dark);
    }
  }
  for (const z of [15.68, 7.48]) pilaster(out, F, zAt(m, z), 0.36, 9.9, detail);
}
/** Strip of coursed stone on a wall. */
function pilaster(out, F, s, half, y1, detail, d = 0.16) {
  const n = detail > 1 ? Math.round(y1 / 1.5) : 1;
  for (let i = 0; i < n; i++)
    slab(
      out,
      'stone',
      F,
      [s - half, s + half],
      [FOOT + ((y1 - FOOT) * i) / n, FOOT + ((y1 - FOOT) * (i + 1)) / n],
      [0, d],
      n > 1 ? COURSES[(i * 3 + Math.round(Math.abs(s) * 2)) % 8] : buff,
      i + 1 === n ? 'bu' : 'but',
    );
  if (detail)
    slab(
      out,
      'base',
      F,
      [s - half - 0.06, s + half + 0.06],
      [BASE, FOOT + 0.02],
      [0, d + 0.12],
      plinthTint,
      'bu',
    );
}
/** Nave above the aisles: clerestory, roof, both gables with their lanterns. */
function nave(out, detail) {
  for (const m of [-1, 1]) {
    const F = sideOf(m, NX);
    panel(out, 'brick', F, ...span(m, EAST, WEST), 10.4, 13.6, 0, brick);
    slab(out, 'stone', F, span(m, EAST, WEST), [13.55, 13.9], [-0.1, 0.32], buff, 'blrt');
    corbels(out, F, span(m, T1 + 0.2, 22.6), 13.12, 13.55, detail, 0.8);
    const x = m * (NX + 0.42);
    sheetRoof(
      out,
      [x, 13.93, EAST + 0.2],
      [x, 13.93, WEST - 0.2],
      [0, 17.45, WEST - 0.2],
      [0, 17.45, EAST + 0.2],
      [m * 0.65, 1, 0],
      [m, 0, 0],
    );
  }
  for (const [z, deg, y0] of [
    [WEST, 0, 5.9],
    [EAST, 180, 10.4],
  ]) {
    const F = frame(0, z, deg);
    if (deg)
      face(
        out,
        'brick',
        F,
        [
          [-5.3, y0],
          [5.3, y0],
          [5.3, 14],
          [0, 17.75],
          [-5.3, 14],
        ],
        0,
        brick,
      );
    for (const k of [-1, 1])
      coping(out, F, [k * 4.3, 14.55], [0, 17.75], [-0.55, 0.16], 0.34, detail);
    climbing(out, F, deg ? 16.75 : 17.05, 0.78, deg ? 4 : 5, deg ? 0.86 : 0.74, detail);
    finialStone(out, 0, z + (deg ? 0.2 : -0.2), 18.02, detail, deg);
    for (const k of [-1, 1]) {
      const x = k * 4.76,
        pz = z + (deg ? 0.42 : -0.42);
      pierTop(out, x, pz, 1.16, deg ? 11 : FOOT, 15.2, detail);
      lantern(out, x, pz, 1.16, 15.2, detail);
    }
  }
}
function pierTop(out, x, z, w, y0, y1, detail) {
  if (y0 < 1) return pier(out, x, z, w, y1, detail);
  const n = detail > 1 ? 3 : 1;
  for (let i = 0; i < n; i++)
    prism(
      out,
      'stone',
      square(x, z, w / 2),
      y0 + ((y1 - y0) * i) / n,
      y0 + ((y1 - y0) * (i + 1)) / n,
      n > 1 ? COURSES[(i * 3) % 8] : buff,
      { top: false },
    );
}
/** Stone cross with a ring over the east gable, a plain knob over the west one. */
function finialStone(out, x, z, y, detail, cross4) {
  if (detail < 1) return;
  const F = frame(x, z, 0);
  box4(
    out,
    'stone',
    x,
    z,
    [[0.2, y - 0.1], [0.13, y + 0.3], cross4 ? [0.08, y + 0.35] : [0.02, y + 1.05]],
    buff,
  );
  if (!cross4) return;
  slab(out, 'stone', F, [-0.08, 0.08], [y + 0.3, y + 1.2], [-0.07, 0.07], buff, 'u');
  slab(out, 'stone', F, [-0.36, 0.36], [y + 0.72, y + 0.9], [-0.06, 0.06], buff, '');
}
/** Rose window: deep round frame, twelve petals and a ring of small lights. */
function rose(out, F, y, detail) {
  const R = 2.2;
  if (detail < 2) {
    disc(out, 'stone', F, 0, y, 2.85, 0.05, buff, detail ? 12 : 8);
    return disc(
      out,
      'glass',
      F,
      0,
      y,
      R - 0.1,
      0.09,
      detail ? rgb('6d655c') : rgb('75695e'),
      detail ? 12 : 8,
    );
  }
  ring(out, F, y, R, 2.5, 0.22, 20, pale);
  ring(out, F, y, 2.5, 2.95, 0.12, 20, buff);
  disc(out, 'stone', F, 0, y, R + 0.02, 0.03, grey, 20);
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6,
      p = (r, t) => at(F, r * Math.sin(a + t), y + r * Math.cos(a + t), 0.05),
      q = [p(0.5, -0.1), p(0.5, 0.1), p(1.22, 0.17), p(1.4, 0), p(1.22, -0.17)];
    for (let j = 1; j < 4; j++) tri(out, 'glass', q[0], q[j], q[j + 1], F.n, dark);
    disc(
      out,
      'glass',
      F,
      1.8 * Math.sin(a + 0.26),
      y + 1.8 * Math.cos(a + 0.26),
      0.27,
      0.05,
      dark,
      6,
    );
  }
  disc(out, 'glass', F, 0, y, 0.26, 0.05, dark, 6);
}
function westFront(out, detail) {
  const F = frame(0, WEST, 0),
    side = ['stone', grey],
    back = ['glass', door],
    doors = [
      {
        s: 0,
        half: 1.12,
        sill: FOOT - 0.55,
        spring: 2.45,
        rise: 1.75,
        n: detail > 1 ? 8 : 4,
        pointed: true,
        depth: 1.1,
        back,
        side,
      },
      ...[-1, 1].map((k) => ({
        s: k * 2.62,
        half: 0.78,
        sill: FOOT - 0.55,
        spring: 2.05,
        rise: 1.2,
        n: detail > 1 ? 6 : 2,
        pointed: true,
        depth: 1.1,
        back,
        side,
      })),
    ];
  if (detail) {
    wall(out, 'brick', F, -AX, AX, 0.1, 5.9, 0, brick, doors);
    // jambs and arches in two steps
    for (const o of doors) {
      archBand(out, 'stone', F, o, 0.24, -0.02, 0.2, pale);
      if (detail > 1)
        archBand(
          out,
          'stone',
          F,
          { ...o, half: o.half + 0.24, rise: o.rise + 0.24 },
          0.16,
          -0.02,
          0.1,
          buff,
        );
      slab(
        out,
        'base',
        F,
        [o.s - o.half, o.s + o.half],
        [BASE, o.sill],
        [-0.02, 0.5],
        plinthTint,
        detail > 1 ? 'bu' : 'blru',
      );
    }
  } else {
    panel(out, 'brick', F, -AX, AX, 0.1, 5.9, 0, brickFar);
    for (const o of doors)
      face(
        out,
        'glass',
        F,
        [
          [o.s - o.half, 0],
          [o.s + o.half, 0],
          [o.s + o.half, o.spring],
          [o.s, o.spring + o.rise],
          [o.s - o.half, o.spring],
        ],
        0.06,
        door,
      );
  }
  if (detail)
    slab(out, 'base', F, [-4.15, 4.15], [BASE, FOOT - 0.55], [0, 0.18], plinthTint, 'blru');
  if (detail)
    for (const [a, b] of [
      [-4.1, -3.6],
      [-1.6, -1.35],
      [1.35, 1.6],
      [3.6, 4.1],
    ])
      slab(
        out,
        'base',
        F,
        [a, b],
        [FOOT - 0.55, FOOT],
        [0, 0.18],
        plinthTint,
        detail > 1 ? 'bu' : 'blru',
      );
  for (const k of [-1, 1])
    slab(
      out,
      'base',
      F,
      k > 0 ? [5.34, 8.05] : [-8.05, -5.34],
      [BASE, FOOT],
      [0, 0.18],
      plinthTint,
      'blru',
    );
  face(
    out,
    'brick',
    F,
    [
      [-5.3, 5.9],
      [5.3, 5.9],
      [5.3, 14],
      [0, 17.75],
      [-5.3, 14],
    ],
    0,
    brick,
  );
  for (const k of [-1, 1]) {
    face(
      out,
      'brick',
      F,
      [
        [k * 5.3, 5.9],
        [k * AX, 5.9],
        [k * AX, 10.9],
        [k * 5.3, 12.75],
      ],
      0,
      brick,
    );
    coping(out, F, [k * 8.2, 11.3], [k * 5.25, 12.78], [-0.5, 0.16], 0.3, detail);
    pair(out, F, k * 6.6, 6.6, 8.95, detail);
    if (detail) {
      band(out, F, k > 0 ? [5.35, 8.05] : [-8.05, -5.35], 6.28, 6.5, detail, 0.12, grey);
      band(out, F, k > 0 ? [5.35, 8.05] : [-8.05, -5.35], 2.5, 2.72, detail, 0.1, grey);
      slit(out, F, k * 6.6, 3.7, detail);
      for (const s of [1.35, 2.62])
        disc(out, 'glass', F, k * (s + 0.05), 4.75, 0.17, 0.03, dark, 6);
    }
    pier(out, k * 8.6, WEST - 0.36, 1.1, 11.75, detail);
    lantern(out, k * 8.6, WEST - 0.36, 1.1, 11.85, detail, 0.98);
  }
  band(out, F, [-4.05, 4.05], 5.72, 6.1, detail, 0.22, pale);
  corbels(out, F, [-4.05, 4.05], 5.3, 5.72, detail, 0.5, 0.16);
  rose(out, F, 10.2, detail);
}

// ---------------------------------------------------------------- transept

function transept(out, m, detail) {
  const F = sideOf(m, TX),
    s0 = zAt(m, TM),
    half = (T1 - T0) / 2,
    arched = {
      s: s0,
      half: 0.95,
      sill: 0.25,
      spring: 2.3,
      rise: 0.95,
      n: detail > 1 ? 8 : 4,
      depth: 0.5,
      back: ['glass', door],
      side: ['stone', grey],
    };
  if (detail) wall(out, 'brick', F, s0 - half, s0 + half, 0.1, 6.7, 0, brick, [arched]);
  else {
    panel(out, 'brick', F, s0 - half, s0 + half, 0.1, 6.7, 0, detail ? brick : brickFar);
    face(
      out,
      'glass',
      F,
      [
        [s0 - 0.95, 0],
        [s0 + 0.95, 0],
        [s0 + 0.95, 2.6],
        [s0, 3.3],
        [s0 - 0.95, 2.6],
      ],
      0.06,
      door,
    );
  }
  face(
    out,
    'brick',
    F,
    [
      [s0 - half, 6.7],
      [s0 + half, 6.7],
      [s0 + half, 11.6],
      [s0, 15.15],
      [s0 - half, 11.6],
    ],
    0,
    brick,
  );
  if (detail) archBand(out, 'stone', F, arched, 0.32, 0, 0.16, buff);
  slab(out, 'base', F, [s0 - 1, s0 + 1], [BASE, 0.25], [-0.1, 0.7], plinthTint, 'bu');
  for (const k of [-1, 1]) {
    const [a, b] = k > 0 ? [s0 + 1.05, s0 + 4.1] : [s0 - 4.1, s0 - 1.05];
    slab(out, 'base', F, [a, b], [BASE, FOOT], [0, 0.18], plinthTint, detail > 1 ? 'bu' : 'blru');
    if (detail)
      band(out, F, [a + (k > 0 ? 0.25 : 0), b - (k > 0 ? 0 : 0.25)], 2.5, 2.72, detail, 0.12, grey);
    slit(out, F, s0 + k * 2.5, 4.35, detail);
    coping(out, F, [s0 + k * 4.35, 11.95], [s0, 15.1], [-0.55, 0.16], 0.34, detail);
    const z = TM - m * k * (half - 0.4);
    pier(out, m * (TX - 0.4), z, 1.16, 12, detail);
    lantern(out, m * (TX - 0.4), z, 1.16, 12.1, detail);
  }
  const all = [s0 - 4.05, s0 + 4.05];
  band(out, F, all, 6.7, 6.95, detail, 0.14, grey);
  if (detail) band(out, F, all, 5.25, 5.6, detail, 0.03, grey);
  for (const k of [-1, 0, 1]) pair(out, F, s0 + k * 2.4, 7.05, 9.55, detail, 0.38);
  disc(out, 'glass', F, s0, 10.95, 0.4, 0.05, dark, detail ? 8 : 4);
  if (detail > 1) ring(out, F, 10.95, 0.4, 0.62, 0.12, 8, grey, s0);
  climbing(out, F, 14.1, 0.8, 4, 0.82, detail, s0);
  // long sides
  for (const [z, deg] of [
    [T0, 180],
    [T1, 0],
  ]) {
    const G = frame(0, z, deg),
      k = deg ? -m : m,
      sp = (a, b) => (k > 0 ? [a, b] : [-b, -a]);
    panel(out, 'brick', G, ...sp(NX - 0.1, TX), 0.5, 11, 0, brick);
    slab(out, 'stone', G, sp(NX + 0.1, 10.95), [10.95, 11.3], [-0.1, 0.32], buff, 'blrt');
    corbels(out, G, sp(NX + 0.6, 10.9), 10.5, 10.95, detail, 0.6);
    if (deg) foot(out, G, sp(CX, TX - 1), detail);
    const e = z + (deg ? -0.42 : 0.42);
    sheetRoof(
      out,
      [m * 4.6, 11.33, e],
      [m * (TX - 0.3), 11.33, e],
      [m * (TX - 0.3), 14.95, TM],
      [m * 3.4, 14.95, TM],
      [0, 1, deg ? -0.65 : 0.65],
      [0, 0, deg ? -1 : 1],
    );
  }
}

// ---------------------------------------------------------------- choir

const onArc = (deg, r = CX) => [-r * Math.sin(deg * DEG), ZC - r * Math.cos(deg * DEG)];
const CHOIR = [
  [CX, EAST + 0.2],
  [-CX, EAST + 0.2],
  [-CX, ZC],
  ...[82, 73, 51, 42, 20, 11, -11, -20, -42, -51, -73, -82].map((a) => onArc(a)),
  [CX, ZC],
];
/** Every edge of a plan as a frame looking out. */
const edges = (plan) =>
  plan.map((a, i) => {
    const b = plan[(i + 1) % plan.length],
      dx = b[0] - a[0],
      dz = b[1] - a[1];
    return {
      F: frame((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, Math.atan2(dz, -dx) / DEG),
      half: Math.hypot(dx, dz) / 2,
      i,
    };
  });
/** Plan moved outward by `d`, corners mitred. */
function grow(plan, d) {
  return plan.map((p, i) => {
    const n = [
        [plan[(i + plan.length - 1) % plan.length], p],
        [p, plan[(i + 1) % plan.length]],
      ].map(([u, v]) => {
        const l = Math.hypot(v[0] - u[0], v[1] - u[1]);
        return [(v[1] - u[1]) / l, -(v[0] - u[0]) / l];
      }),
      k = d / (1 + n[0][0] * n[1][0] + n[0][1] * n[1][1]);
    return [p[0] + (n[0][0] + n[1][0]) * k, p[1] + (n[0][1] + n[1][1]) * k];
  });
}
/** Course that follows the choir wall: outer face, top and underside. */
function ledge(out, slot, reach, y0, y1, tint, under = true) {
  const o = grow(CHOIR, reach);
  for (let k = 1; k + 1 < CHOIR.length + 1; k++) {
    const j = (k + 1) % CHOIR.length,
      n = [o[j][1] - o[k][1], 0, o[k][0] - o[j][0]],
      p = (q, y) => [q[0], y, q[1]];
    quad(out, slot, p(o[k], y0), p(o[j], y0), p(o[j], y1), p(o[k], y1), n, tint);
    quad(out, slot, p(o[k], y1), p(o[j], y1), p(CHOIR[j], y1), p(CHOIR[k], y1), UP, tint);
    if (under)
      quad(out, slot, p(o[k], y0), p(o[j], y0), p(CHOIR[j], y0), p(CHOIR[k], y0), DOWN, tint);
  }
}
/** Row of small arches on colonnettes in front of a pale back. */
function gallery(out, F, s0, s1, n, detail) {
  const w = (s1 - s0) / n;
  if (detail < 2) {
    panel(out, 'stone', F, s0, s1, 9.25, 10.5, 0.04, galleryFar);
    return;
  }
  panel(out, 'stone', F, s0, s1, 9.3, 10.1, 0.02, infill);
  panel(out, 'glass', F, s0, s1, 10.1, 10.42, 0.02, dark);
  band(out, F, [s0 - 0.05, s1 + 0.05], 9.14, 9.3, detail, 0.16, pale);
  slab(out, 'brick', F, [s0, s1], [10.42, 10.6], [0, 0.14], brick, 'blr');
  for (let i = 0; i <= n; i++)
    slab(
      out,
      'stone',
      F,
      [s0 + i * w - 0.06, s0 + i * w + 0.06],
      [9.3, 10.12],
      [0, 0.14],
      buff,
      'btu',
    );
  for (let i = 0; i < n; i++) {
    const a = s0 + i * w,
      p = (s, h) => at(F, s, h, 0.14);
    tri(out, 'brick', p(a, 10.12), p(a + w * 0.34, 10.42), p(a, 10.42), F.n, brick);
    tri(out, 'brick', p(a + w, 10.12), p(a + w * 0.66, 10.42), p(a + w, 10.42), F.n, brick);
  }
}
/** Round-headed window with two pointed lights in a pale frame. */
function twin(out, F, y0, y1, detail) {
  const h = 0.74,
    spring = y1 - h;
  if (detail < 2) {
    light(out, F, 0, h, y0, y1, 1, { round: true });
    return panel(out, 'stone', F, -0.08, 0.08, y0, y1 - 0.1, 0.12, pale);
  }
  const top = arch(h, spring, h, 8).reverse();
  face(out, 'stone', F, [[-h, y0], [h, y0], ...top], 0.02, buff);
  archBand(out, 'stone', F, { s: 0, half: h, sill: y0, spring, rise: h, n: 8 }, 0.13, 0, 0.2, pale);
  ring4(out, F, spring, h + 0.13, h + 0.42);
  for (const k of [-1, 1])
    light(out, F, k * 0.38, 0.29, y0 + 0.1, y1 - 0.28, 2, { w: 0, lift: 0.05 });
  for (const s of [-0.7, 0, 0.7])
    slab(out, 'stone', F, [s - 0.06, s + 0.06], [y0, spring - 0.05], [0.02, 0.17], pale, 'btu');
  slab(out, 'stone', F, [-h - 0.1, h + 0.1], [y0 - 0.18, y0], [0, 0.24], grey, 'b');
}
/** Arch stones around a round window head, every other one of brick. */
function ring4(out, F, y, r0, r1) {
  for (let i = 0; i < 9; i += 2) {
    const p = (k, r) =>
      at(F, -r * Math.cos((k * Math.PI) / 9), y + r * Math.sin((k * Math.PI) / 9), 0.03);
    quad(out, 'stone', p(i, r0), p(i + 1, r0), p(i + 1, r1), p(i, r1), F.n, buff);
  }
}
/** Far level of the choir: five plain sides. */
function choirFar(out) {
  const R = CX + 0.05,
    points = [
      [-R, EAST + 0.2],
      ...[90, 54, 18, -18, -54, -90].map((a) => onArc(a, R)),
      [R, EAST + 0.2],
    ],
    apex = [0, 14.5, ZC];
  for (let i = 0; i + 1 < points.length; i++) {
    const [a, b] = [points[i], points[i + 1]],
      dx = b[0] - a[0],
      dz = b[1] - a[1],
      F = frame((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, Math.atan2(dz, -dx) / DEG),
      half = Math.hypot(dx, dz) / 2;
    panel(out, 'brick', F, -half, half, BASE, 10.8, 0, brickFar);
    slab(out, 'stone', F, [-half - 0.1, half + 0.1], [10.8, 11.6], [-0.1, 0.34], buff, 'blrt');
    const [p, q] = [at(F, -half - 0.1, 11.6, 0.34), at(F, half + 0.1, 11.6, 0.34)];
    if (Math.abs(dx) < 0.01) {
      quad(out, 'roof', p, q, [0, 14.5, q[2]], [0, 14.5, p[2]], [F.n[0] * 0.5, 1, 0], sheet);
      if (dz > 0) continue;
      panel(out, 'stone', F, -half + 0.5, half - 0.5, 9.25, 10.4, 0.05, galleryFar);
      continue;
    }
    tri(out, 'roof', p, q, apex, add(F.n, [0, 1.6, 0]), sheet);
    slab(out, 'base', F, [-half - 0.05, half + 0.05], [BASE, FOOT], [0, 0.18], plinthTint, 'blrtu');
    panel(out, 'glass', F, -0.75, 0.75, 4, 7.2, 0.05, paneFar);
    panel(out, 'stone', F, -half + 0.4, half - 0.4, 9.25, 10.4, 0.05, galleryFar);
  }
}
function choir(out, detail) {
  if (!detail) return choirFar(out);
  for (const e of edges(CHOIR)) {
    if (!e.i) continue;
    const straight = e.i === 1 || e.i === CHOIR.length - 1,
      narrow = !straight && e.half < 0.6,
      strip = narrow && e.half > 0.42;
    panel(out, 'brick', e.F, -e.half, e.half, 0.5, 10.9, 0, brick);
    if (strip) {
      const n = detail > 1 ? 6 : 1;
      for (let i = 0; i < n; i++)
        slab(
          out,
          'stone',
          e.F,
          [-e.half + 0.02, e.half - 0.02],
          [FOOT + (9.95 * i) / n, FOOT + (9.95 * (i + 1)) / n],
          [0, 0.12],
          n > 1 ? COURSES[(i * 3 + e.i) % 8] : buff,
          'btu',
        );
    } else if (!straight && !narrow) {
      twin(out, e.F, 4, 7.5, detail);
      gallery(out, e.F, -e.half + 0.06, e.half - 0.06, 4, detail);
      if (detail) band(out, e.F, [-e.half, e.half], 2.35, 2.8, detail, 0.03, ochre);
    } else if (straight) {
      const m = e.i === 1 ? -1 : 1;
      if (m > 0) continue; // behind the south room
      for (const [z0, z1] of [
        [-18.7, -15.8],
        [-14.9, -12],
      ])
        gallery(out, e.F, ...straightSpan(e, z0, z1), 5, detail);
      const c = straightSpan(e, -15.7, -15);
      slab(out, 'stone', e.F, c, [6, 10.75], [0, 0.12], buff, 'btu');
    }
  }
  ledge(out, 'base', 0.2, BASE, FOOT, plinthTint, false);
  ledge(out, 'stone', 0.14, 3.62, 3.84, grey, detail > 1);
  // corbelled cornice
  if (detail > 1) {
    ledge(out, 'stone', 0.1, 10.76, 10.9, buff);
    for (const e of edges(CHOIR))
      if (e.i && e.i < CHOIR.length - 1)
        corbels(out, e.F, [-e.half, e.half], 10.9, 11.2, detail, 0.42, 0.24);
  }
  ledge(out, 'brick', 0.02, 10.88, 11.22, brickDark, false);
  ledge(out, 'stone', 0.34, 11.2, 11.62, buff);
  const eave = grow(CHOIR, 0.46),
    low = (q) => [q[0], 11.64, q[1]],
    apex = [0, 14.5, ZC];
  for (let k = 2; k + 1 < CHOIR.length; k++) {
    const [a, b] = [eave[k], eave[k + 1]],
      n = [b[1] - a[1], 0, a[0] - b[0]];
    tri(out, 'roof', low(a), low(b), apex, add(unit(n), [0, 1.6, 0]), sheet);
    quad(out, 'roof', low(a), low(b), [b[0], 11.5, b[1]], [a[0], 11.5, a[1]], n, sheetEdge);
  }
  for (const m of [-1, 1]) {
    const x = m * (CX + 0.46);
    sheetRoof(
      out,
      low(eave[m < 0 ? 2 : CHOIR.length - 1]),
      [x, 11.64, EAST + 0.1],
      [0, 14.5, EAST + 0.1],
      apex,
      [m * 0.5, 1, 0],
      [m, 0, 0],
    );
  }
}
/** Stretch of the straight north wall between two z values. */
const straightSpan = (e, z0, z1) => {
  const c = e.F.o[2],
    [a, b] = [(z0 - c) * e.F.s[2], (z1 - c) * e.F.s[2]];
  return a < b ? [a, b] : [b, a];
};

// ---------------------------------------------------------------- low rooms beside the choir

/** Room under a single slope that leans on a wall: inner and outer edge as [x, y], from z0 to z1. */
function lean(out, m, [xi, yi], [xo, yo], [z0, z1], detail, back = true) {
  const F = sideOf(m, xo),
    E = frame(0, z0, 180),
    s = (x) => -m * x,
    drop = (yi - yo) / (xo - xi),
    ext = 0.3,
    lip = detail ? 0.3 : -0.12;
  panel(out, 'brick', F, ...span(m, z0, z1), 0.5, yo, 0, brick);
  slab(out, 'base', F, span(m, z0 - 0.15, z1), [BASE, FOOT], [0, 0.15], plinthTint, 'blru');
  if (back) {
    face(
      out,
      'brick',
      E,
      m < 0
        ? [
            [s(xi), 0.5],
            [s(xo), 0.5],
            [s(xo), yo],
            [s(xi), yi],
          ]
        : [
            [s(xo), 0.5],
            [s(xi), 0.5],
            [s(xi), yi],
            [s(xo), yo],
          ],
      0,
      brick,
    );
    slab(
      out,
      'base',
      E,
      m < 0 ? [s(xi), s(xo) + 0.15] : [s(xo) - 0.15, s(xi)],
      [BASE, FOOT],
      [0, 0.15],
      plinthTint,
      'blru',
    );
    if (detail)
      coping(
        out,
        E,
        [s(xo + 0.12), yo - 0.02],
        [s(xi), yi + drop * 0.12 - 0.02],
        [-0.4, 0.14],
        0.2,
        detail,
      );
  }
  const x = m * (xo + ext),
    y = yo + 0.1 - drop * ext;
  sheetRoof(
    out,
    [x, y, z0 + lip],
    [x, y, z1],
    [m * xi, yi + 0.1, z1],
    [m * xi, yi + 0.1, z0 + lip],
    [m * drop, 1, 0],
    [m, 0, 0],
  );
  slab(
    out,
    'brick',
    F,
    span(m, z0 + Math.max(0, lip), z1),
    [yo - 0.35, yo],
    [0, 0.1],
    brickDark,
    'blrt',
  );
}
function northRooms(out, detail) {
  const z = -20.2;
  lean(out, -1, [5.2, 7.65], [9.1, 6.1], [z, T0], detail);
  const E = frame(0, z, 180);
  if (detail) {
    for (const F of [E]) band(out, F, [5.5, 8.3], 3.55, 3.75, detail, 0.1, grey);
    band(out, sideOf(-1, 9.1), span(-1, -19.2, -18), 3.55, 3.75, detail, 0.1, grey);
    // trefoil in a stone plate
    panel(out, 'stone', E, 6.45, 7.45, 4.65, 5.8, 0.04, buff);
    for (const [s, y] of [
      [6.95, 5.42],
      [6.8, 5.12],
      [7.1, 5.12],
    ])
      disc(
        out,
        'glass',
        E,
        s,
        y,
        0.17,
        s === 6.95 ? 0.06 : s < 6.95 ? 0.065 : 0.07,
        rgb('8a7a34'),
        6,
      );
  }
  pier(out, -8.8, z + 0.34, 0.96, 6.6, detail);
  lantern(out, -8.8, z + 0.34, 0.96, 6.7, detail, 0.84);
  // lower room toward the transept door
  lean(out, -1, [9.1, 5.4], [12.7, 3.6], [-18, T0 + 0.1], detail);
  face(
    out,
    'brick',
    frame(0, T0 + 0.1, 0),
    [
      [-12.7, 0.5],
      [-11.2, 0.5],
      [-11.2, 4.35],
      [-12.7, 3.6],
    ],
    0,
    brick,
  );
  slab(
    out,
    'base',
    frame(0, T0 + 0.1, 0),
    [-12.85, -12],
    [BASE, FOOT],
    [0, 0.05],
    plinthTint,
    'blru',
  );
  const G = frame(0, -18, 180),
    N = sideOf(-1, 12.7);
  pair(out, G, 11.05, 1.35, 2.55, detail, 0.33);
  panel(out, 'glass', N, -16.65, -15.35, 0.35, 2.55, 0.05, door);
  if (!detail) return;
  for (const [F, a, b, y] of [
    [G, 10.2, 11.95, 2.95],
    [N, -17.2, -13.4, 2.98],
  ]) {
    // thin sheet canopy, seen from above and from below
    const p = [at(F, a, y + 0.2, 0), at(F, b, y + 0.2, 0), at(F, b, y, 0.85), at(F, a, y, 0.85)];
    quad(out, 'roof', ...p, add(UP, F.n), sheet);
    quad(out, 'roof', ...p.map((q) => [q[0], q[1] - 0.05, q[2]]), DOWN, sheetEdge);
    quad(
      out,
      'roof',
      p[3],
      p[2],
      [p[2][0], p[2][1] - 0.05, p[2][2]],
      [p[3][0], p[3][1] - 0.05, p[3][2]],
      F.n,
      sheetEdge,
    );
  }
}
function southRooms(out, detail) {
  const x = 10.1,
    F = sideOf(1, x);
  lean(out, 1, [CX - 0.3, 10.95], [x, 7.2], [TZ + 2.2, T0], detail, false);
  if (detail) band(out, F, span(1, TZ + 2.2, -12), 5, 5.2, detail, 0.1, grey);
  for (let i = 0; i < 5; i++)
    light(out, F, zAt(1, -18 + i * 1.12), 0.33, 5.35, 6.75, detail, { w: 0.11 });
  if (!detail) return;
  band(out, F, span(1, TZ + 2.2, -12), 2.5, 2.72, detail, 0.1, grey);
  for (const z of [-17, -14]) slit(out, F, zAt(1, z), 3.7, detail);
}
/** Gabled porch at the south side of the tower. */
function porch(out, detail) {
  const [x0, x1, z0, z1] = [10, 15.2, -21.7, -18.5],
    mid = 12.95,
    eave = 3.3,
    top = 4.95,
    lip = detail ? 0.2 : -0.1;
  for (const [z, deg] of [
    [z1, 0],
    [z0, 180],
  ]) {
    const F = frame(0, z, deg),
      k = deg ? -1 : 1,
      p = [
        [x0, 0.5],
        [x1, 0.5],
        [x1, eave - 0.35],
        [mid, top],
        [x0, top - (mid - x0) * 0.93 - 0.02],
      ].map(([x, y]) => [k * x, y]);
    face(out, 'brick', F, p, 0, brick);
    slab(
      out,
      'base',
      F,
      k > 0 ? [x0, x1 + 0.15] : [-x1 - 0.15, -x0],
      [BASE, FOOT],
      [0, 0.15],
      plinthTint,
      'blru',
    );
    if (detail)
      for (const e of [-1, 1])
        coping(
          out,
          F,
          [k * mid + e * 2.2, top - 2.2 * 0.93],
          [k * mid, top],
          [-0.3, 0.14],
          0.24,
          detail,
        );
    if (deg) continue;
    light(out, F, mid, 0.72, 0.8, 3, detail, { tint: door, w: 0.2 });
    if (detail) for (const x of [11.55, 14.2]) light(out, F, x, 0.24, 1.2, 2.3, detail, { w: 0.1 });
  }
  const S = sideOf(1, x1);
  panel(out, 'brick', S, ...span(1, z0, z1), 0.5, eave - 0.3, 0, brick);
  slab(out, 'base', S, span(1, z0 - 0.15, z1 + 0.15), [BASE, FOOT], [0, 0.15], plinthTint, 'blru');
  const e = x1 + 0.25,
    y = top - (e - mid) * 0.93;
  sheetRoof(
    out,
    [e, y, z0 + lip],
    [e, y, z1 - lip],
    [mid, top + 0.05, z1 - lip],
    [mid, top + 0.05, z0 + lip],
    [0.9, 1, 0],
    [1, 0, 0],
  );
  const w = top - (mid - x0) * 0.93;
  quad(
    out,
    'roof',
    [x0, w, z0 + lip],
    [x0, w, z1 - lip],
    [mid, top + 0.05, z1 - lip],
    [mid, top + 0.05, z0 + lip],
    [-0.9, 1, 0],
    sheet,
  );
  for (const x of [10.75, 15]) {
    pier(out, x, z1 - 0.24, 0.76, 3.9, detail);
    lantern(out, x, z1 - 0.24, 0.76, 4, detail, 0.68);
  }
}

// ---------------------------------------------------------------- tower

const TX0 = 8,
  TZ = -21.2,
  H = 2.2;
function tower(out, detail) {
  const sq = (h) => square(TX0, TZ, h);
  prism(out, 'base', sq(H + 0.3), BASE, 0.55, plinthTint, { topSlot: 'base' });
  prism(out, 'base', sq(H + 0.14), 0.5, 1.1, plinthTint, { topSlot: 'base' });
  for (let q = 0; q < 4; q++) {
    const F = { ...frame(TX0, TZ, q * 90) };
    F.o = at(F, 0, 0, H);
    const o = {
      s: 0,
      half: 1.16,
      sill: 22.05,
      spring: 23.95,
      rise: 1.75,
      n: 8,
      pointed: true,
      depth: 0.45,
      back: ['glass', dark],
      side: ['stone', grey],
    };
    if (detail > 1) wall(out, 'brick', F, -H, H, 0.9, 28, 0, brick, [o]);
    else panel(out, 'brick', F, -H, H, 0.9, 28, 0, detail ? brick : brickFar);
    towerFace(out, F, o, detail);
  }
  // stringcourse under the bells and the cornice
  for (const [y0, y1, d] of [
    [21.05, 21.45, 0.24],
    [27.95, 28.3, 0.42],
  ]) {
    if (!detail) {
      prism(out, 'stone', sq(H + d), y0, y1, buff, { top: y1 < 28 });
      continue;
    }
    box4(
      out,
      'stone',
      TX0,
      TZ,
      [
        [H - 0.02, y0 - (detail > 1 ? 0.12 : 0)],
        [H + d, y0],
        [H + d, y1],
        [H - 0.02, y1 + 0.06],
      ],
      buff,
    );
  }
  spire(out, detail);
}
function towerFace(out, F, o, detail) {
  // pale courses
  const rows =
    detail > 1
      ? [
          [2.3, 2.6],
          [5.35, 5.75],
          [9.5, 9.95],
          [12.8, 13.05],
          [17.15, 17.75],
          [22.35, 22.65],
          [23.3, 23.62],
          [26.55, 26.75],
        ]
      : [
          [5.35, 5.75],
          [9.5, 9.95],
          [17.15, 17.75],
        ];
  for (const [a, b] of rows) {
    if (a > 22 && a < 26)
      for (const k of [-1, 1])
        band(out, F, k > 0 ? [1.45, H] : [-H, -1.45], a, b, detail, 0.03, pale);
    else band(out, F, [-H, H], a, b, detail, 0.03, pale);
  }
  // chequered belt of brick and stone
  if (detail > 1)
    for (let j = 0; j < 2; j++)
      for (let i = 0; i < 7; i++) {
        const s = -H + 0.16 + (i + (j % 2) * 0.5) * 0.61;
        if (s + 0.3 < H)
          panel(out, 'stone', F, s, s + 0.3, 19.8 + j * 0.5, 20.15 + j * 0.5, 0.03, buff);
      }
  else panel(out, 'stone', F, -H, H, 19.8, 20.6, 0.03, clay);
  for (const [y0, y1] of [
    [5.6, 7.2],
    [10.5, 12.5],
    [15.8, 18.9],
  ])
    light(out, F, 0, 0.2, y0, y1, detail, {
      w: 0.12,
      d: 0.06,
      round: true,
      tint: dark,
      lift: 0.045,
    });
  if (detail < 2) {
    face(
      out,
      'stone',
      F,
      [
        [-1.4, 22],
        [1.4, 22],
        [1.4, 24.2],
        [0, 26.1],
        [-1.4, 24.2],
      ],
      0.04,
      buff,
    );
    face(
      out,
      'glass',
      F,
      [
        [-1.05, 22.1],
        [1.05, 22.1],
        [1.05, 24.1],
        [0, 25.5],
        [-1.05, 24.1],
      ],
      0.08,
      rgb('4a4038'),
    );
    return;
  }
  archBand(out, 'stone', F, o, 0.3, 0, 0.1, pale);
  // three lights with tracery, set back in the opening
  const d = -0.16;
  for (const s of [-1.06, -0.36, 0.36, 1.06])
    slab(out, 'stone', F, [s - 0.07, s + 0.07], [22.05, 23.75], [d - 0.12, d], pale, 'btu');
  for (const s of [-0.71, 0, 0.71])
    archBand(
      out,
      'stone',
      F,
      { s, half: 0.24, sill: 23.75, spring: 23.75, rise: 0.36, n: 4, pointed: true },
      0.1,
      d - 0.12,
      d,
      pale,
    );
  for (const [s, y] of [
    [-0.36, 24.5],
    [0.36, 24.5],
    [0, 25.05],
  ])
    tracery(out, F, s, y, d);
  slab(out, 'stone', F, [-1.3, 1.3], [21.9, 22.05], [-0.45, 0.14], buff, 'b');
  for (const k of [-1, 1]) {
    disc(out, 'stone', F, k * 1.55, 26.15, 0.27, 0.05, buff, 8);
    disc(out, 'glass', F, k * 1.55, 26.15, 0.16, 0.08, dark, 6);
  }
  corbels(out, F, [-H, H], 27.4, 27.85, detail, 0.5, 0.3);
}
/** Open stone ring in the head of the bell openings. */
function tracery(out, F, s, y, d) {
  const p = (i, r) =>
    at(F, s + r * Math.sin((i * Math.PI) / 4), y + r * Math.cos((i * Math.PI) / 4), d);
  for (let i = 0; i < 8; i++)
    quad(out, 'stone', p(i, 0.18), p(i + 1, 0.18), p(i + 1, 0.31), p(i, 0.31), F.n, pale);
}
/** Eight-sided spire that rises from a square eave, with a small spike on each corner. */
function spire(out, detail) {
  const e = H + 0.46,
    y0 = 28.3,
    k = 1 / Math.cos(Math.PI / 8),
    line = [
      [e, y0 + 0.02],
      [2.12, 29.9],
      [1.68, 31.3],
      [0.09, 35.95],
    ];
  flat(out, 'stone', square(TX0, TZ, e), y0, grey, false);
  prism(out, 'stone', square(TX0, TZ, e), y0, y0 + 0.08, spireTint, { topTint: spireTint });
  lathe(
    out,
    'stone',
    [TX0, TZ],
    (detail ? line : [line[0], line[1], line[3]]).map(([r, y]) => [r * k, y]),
    8,
    spireTint,
  );
  // corners of the square, drawn up to a spike that leans on the spire
  for (const [i, j] of [
    [1, 1],
    [1, -1],
    [-1, -1],
    [-1, 1],
  ]) {
    const q = (a, y, b = a) => [TX0 + i * a, y, TZ + j * b],
      t = e * Math.tan(Math.PI / 8),
      c = q(e, y0 + 0.08),
      a = q(e, y0 + 0.08, t),
      b = q(t, y0 + 0.08, e),
      tip = q(1.5, 31.5);
    tri(out, 'stone', a, c, tip, [i, 0.4, 0], spireTint);
    tri(out, 'stone', c, b, tip, [0, 0.4, j], spireTint);
    if (detail) tri(out, 'stone', a, b, tip, [-i, 0.4, -j], spireTint);
    if (detail > 1) finial(out, tip[0], tip[2], tip[1] - 0.08, 0.5);
  }
  if (!detail) return;
  lathe(
    out,
    'glass',
    [TX0, TZ],
    [
      [0.05, 35.9],
      [0.04, 37],
    ],
    3,
    iron,
  );
  slab(out, 'glass', frame(TX0, TZ, 90), [-0.3, 0.3], [36.45, 36.58], [-0.03, 0.03], iron, 'lrtu');
  if (detail > 1) disc(out, 'glass', frame(TX0, TZ, 90), 0.05, 36.95, 0.2, 0.02, iron, 6);
  if (detail > 1) disc(out, 'glass', frame(TX0, TZ, 270), -0.05, 36.95, 0.2, 0.02, iron, 6);
}

function ventilator(out, detail) {
  box4(
    out,
    'stone',
    0,
    -6.2,
    [[0.42, 17], [0.42, 18.3], ...(detail > 1 ? [[0.52, 18.32]] : []), [0.02, 18.85]],
    cream,
  );
}
function build(detail) {
  return (out) => {
    for (const m of [-1, 1]) {
      aisle(out, m, detail);
      transept(out, m, detail);
    }
    nave(out, detail);
    westFront(out, detail);
    choir(out, detail);
    northRooms(out, detail);
    southRooms(out, detail);
    porch(out, detail);
    tower(out, detail);
    if (detail) ventilator(out, detail);
  };
}
export const buildMaster = build(2);
export const buildDistrict = build(1);
export const buildSkyline = build(0);
/** Near view and street share one mesh. */
export const buildCloseup = buildMaster;
export const buildStreet = buildMaster;
