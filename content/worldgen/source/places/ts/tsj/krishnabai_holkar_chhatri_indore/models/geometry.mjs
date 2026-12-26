/**
 * Chhatri of Krishnabai Holkar at Krishnapura, Indore: an open pillared hall of brown sandstone on
 * a carved plinth, with a lower porch and a stair toward the river, bangla roofs over the wide
 * arches, and a shrine tower with stepped plan, ribbed belly and straight tapering spire behind it.
 *
 * Model axes: +Z the front toward the river (east), +X north, y 0 the ground outside.
 * The hall follows the open building outline; heights are measured on open photographs.
 */
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_sandstone', roughness: 0.88 },
  basalt: { slot: 'foundation', graph: 'stone_ashlar', roughness: 0.9 },
  marble: { slot: 'trim', graph: 'stone_limestone', roughness: 0.7 },
  roof: { slot: 'roof', graph: 'concrete_plain', roughness: 0.92 },
  glass: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'Door, pierced openings and shade inside',
    roughness: 0.7,
  },
};
const sand = rgb('9a7460'),
  sand2 = rgb('a8826c'),
  deep = rgb('7f5f50'),
  grey = rgb('6d6b6c'),
  grey2 = rgb('7a7776'),
  red = rgb('8f6253'),
  far = rgb('786863'),
  lip = rgb('8d857d'),
  slate = rgb('857d74'),
  pave = rgb('a59a8c'),
  cream = rgb('d9d3c4'),
  gold = rgb('b99240'),
  wood = rgb('49372f'),
  dark = rgb('3b322e'),
  brass = rgb('c9b98f'),
  rust = rgb('80625a'),
  umber = rgb('756158'),
  pale = rgb('b59a86');
/** Foundations reach below the lowest ground at the plinth. */
const FOOT = -1.5;
/** Heights: porch floor, hall floor, arch springing, ceiling, eave lip, eave root, parapet crest. */
const P = 1.6,
  F0 = 2.35,
  SPRING = 4.6,
  CEIL = 6.75,
  LIP = 6.5,
  ROOT = 6.9,
  CREST = 7.7;
/** Pillar lines: east to west and south to north. */
const ZS = [7.1, 4, 2, 0, -3.1, -5.1, -7.1],
  XS = [-5.55, -3.55, -1.55, 1.55, 3.55, 5.55];
/** Middle of the shrine tower. */
const TZ = -10.55;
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
/** Cusped arch line over a half width: `lobes` scallops, `per` steps each; plain when `per` is 0. */
function cusped(half, spring, rise, lobes, per) {
  const base = (t) => {
    const a = Math.PI * t;
    return [-half * Math.cos(a), spring + rise * Math.sin(a) ** 0.9];
  };
  if (!per) return Array.from({ length: lobes + 1 }, (_, i) => base(i / lobes));
  const line = [];
  for (let i = 0; i < lobes; i++)
    for (let k = 0; k < per; k++) {
      const t = (i + k / per) / lobes,
        [s, h] = base(t),
        q = i ? 1 - 0.09 + 0.09 * Math.sin((Math.PI * k) / per) : 1;
      line.push([s * (k ? 1 : q), k ? h : i ? spring + (h - spring) * q : h]);
    }
  line.push(base(1));
  return line;
}
/** Wall above the springing between two pillars with a cusped arch cut out, seen from both sides. */
function archBay(out, L, F, half, wide, top, tint, { faces = 'fb', thick = 0.16 } = {}) {
  const open = half - (wide ? 0.32 : 0.36),
    spring = SPRING - 0.15,
    rise = wide ? 1.75 : 1.1,
    line = cusped(open, spring, rise, L > 2 ? (wide ? 9 : 7) : wide ? 6 : 4, L > 2 ? 3 : 0);
  for (let i = 0; i + 1 < line.length; i++) {
    const [a, b] = [line[i], line[i + 1]];
    if (faces.includes('f'))
      quad(
        out,
        'stone',
        at(F, a[0], a[1], thick),
        at(F, b[0], b[1], thick),
        at(F, b[0], top, thick),
        at(F, a[0], top, thick),
        F.n,
        tint,
      );
    if (faces.includes('b'))
      quad(
        out,
        'stone',
        at(F, a[0], a[1], -thick),
        at(F, b[0], b[1], -thick),
        at(F, b[0], top, -thick),
        at(F, a[0], top, -thick),
        neg(F.n),
        tint,
      );
    const m = -(a[0] + b[0]) / 2;
    quad(
      out,
      'stone',
      at(F, a[0], a[1], thick),
      at(F, b[0], b[1], thick),
      at(F, b[0], b[1], -thick),
      at(F, a[0], a[1], -thick),
      [F.s[0] * m, -0.7, F.s[2] * m],
      deep,
    );
  }
  for (const s of [-1, 1]) {
    const [p, q] = [s * open, s * (half - 0.05)].sort((a, b) => a - b);
    if (faces.includes('f')) panel(out, 'stone', F, p, q, spring, top, thick, tint);
    if (faces.includes('b'))
      quad(
        out,
        'stone',
        at(F, p, spring, -thick),
        at(F, q, spring, -thick),
        at(F, q, top, -thick),
        at(F, p, top, -thick),
        neg(F.n),
        tint,
      );
    quad(
      out,
      'stone',
      at(F, p, spring, -thick),
      at(F, q, spring, -thick),
      at(F, q, spring, thick),
      at(F, p, spring, thick),
      DOWN,
      deep,
    );
  }
}
/** Three joined pierced openings in the frieze over a narrow arch. */
function frieze(out, L, F, y, d) {
  for (const s of L > 2 ? [-0.36, 0, 0.36] : [0]) {
    const [w, h] = L > 2 ? [s ? 0.15 : 0.22, s ? 0.13 : 0.17] : [0.52, 0.13];
    if (L > 2) {
      const ring = [
        [-w, 0],
        [-w / 2, -h],
        [w / 2, -h],
        [w, 0],
        [w / 2, h],
        [-w / 2, h],
      ].map(([a, b]) => at(F, s + a, y + b, d));
      for (let i = 1; i < 5; i++) tri(out, 'glass', ring[0], ring[i], ring[i + 1], F.n, dark);
    } else panel(out, 'glass', F, s - w, s + w, y - h, y + h, d, dark);
  }
  if (L > 2)
    for (const [a, b] of [
      [y + 0.26, y + 0.32],
      [y - 0.33, y - 0.27],
    ])
      slab(out, 'stone', F, [-0.72, 0.72], [a, b], [d - 0.03, d + 0.05], sand2, 'b');
}
/** A pillar on a pedestal with lotus foot, fluted shaft and capital, up to the ceiling. */
function pillar(out, L, x, z, y, outer) {
  const F = frame(x, z, 0),
    foot = y + (outer ? 0.75 : 0.35),
    h = outer ? 0.31 : 0.27;
  slab(out, 'stone', F, [-h, h], [y, foot], [-h, h], sand2, 'u');
  if (L > 2)
    slab(
      out,
      'stone',
      F,
      [-h - 0.06, h + 0.06],
      [foot - 0.2, foot - 0.08],
      [-h - 0.06, h + 0.06],
      sand,
      '',
    );
  const shaft =
    L > 2
      ? [
          [0.2, foot],
          [0.29, foot + 0.12],
          [0.3, foot + 0.26],
          [0.25, foot + 0.42],
          [0.24, foot + 0.7],
          [0.2, SPRING - 0.62],
          [0.25, SPRING - 0.54],
          [0.24, SPRING - 0.42],
          [0.38, SPRING - 0.15],
        ]
      : [
          [0.28, foot],
          [0.21, SPRING - 0.55],
          [0.38, SPRING - 0.15],
        ];
  lathe(out, 'stone', [x, z], shaft, L > 2 ? 10 : 6, sand, { cap: true });
  slab(out, 'stone', F, [-0.21, 0.21], [SPRING - 0.15, CEIL], [-0.21, 0.21], sand, 't');
}
/** Figure on a bracket at the head of an outer pillar. */
function figure(out, F, d) {
  slab(out, 'stone', F, [-0.12, 0.12], [4.72, 4.95], [d, d + 0.2], sand2, 'b');
  slab(out, 'stone', F, [-0.1, 0.1], [4.95, 5.62], [d, d + 0.15], pale, 'bu');
  slab(out, 'stone', F, [-0.17, 0.17], [5.3, 5.5], [d, d + 0.11], sand2, 'b');
  slab(out, 'stone', F, [-0.07, 0.07], [5.62, 5.84], [d, d + 0.16], pale, 'bu');
  slab(out, 'stone', F, [-0.15, 0.15], [5.9, 6.05], [d, d + 0.24], sand2, 'b');
}
/** The four outer sides as runs of bays: frame at the pillar line and bays as [middle, half, wide, porch]. */
const sides = () => {
  const mid = (list, sign) =>
    list.slice(1).map((b, i) => {
      const a = list[i];
      return [(sign * (a + b)) / 2, Math.abs(b - a) / 2, Math.abs(b - a) > 2.5];
    });
  return [
    { name: 'e', F: frame(0, 7.1, 0), half: 5.55, bays: mid(XS, 1) },
    { name: 'n', F: frame(5.55, 0, 90), half: 7.1, bays: mid(ZS, -1) },
    { name: 's', F: frame(-5.55, 0, 270), half: 7.1, bays: mid(ZS, 1) },
    {
      name: 'w',
      F: frame(0, -7.1, 180),
      half: 5.55,
      bays: mid(XS, -1).filter(([s]) => Math.abs(s) > 4),
    },
  ];
};
const move = (F, s) => ({ ...F, o: at(F, s, 0) });
/** Floors, plinth with its bands, balustrades and both stairs. */
function base(out, L) {
  const ring = (g, back = -7.7) => [
    [-5.55 - g, 7.1 + g],
    [5.55 + g, 7.1 + g],
    [5.55 + g, back],
    [-5.55 - g, back],
  ];
  prism(out, 'basalt', ring(0.7), FOOT, P, L ? grey2 : grey, { topSlot: 'stone', topTint: pave });
  if (L > 1) {
    const Fs = [
      [frame(0, 7.8, 0), 6.25, 6.25],
      [frame(6.25, 0, 90), 7.8, 7.7],
      [frame(-6.25, 0, 270), 7.7, 7.8],
    ];
    for (const [F, l, r] of Fs) {
      for (const [y0, y1, d] of [
        [P - 0.2, P - 0.03, 0.08],
        [FOOT, 0.25, 0.14],
      ])
        slab(out, 'basalt', F, [-l, r], [y0, y1], [0, d], grey, 'b');
      const n = Math.round((l + r) / 2.2);
      for (let i = 0; i < n; i++) {
        const s = -l + ((i + 0.5) * (l + r)) / n,
          w = (l + r) / n / 2 - 0.22;
        if (F === Fs[0][0] && Math.abs(s) < 1.7) continue;
        if (L > 2) slab(out, 'stone', F, [s - w, s + w], [0.36, 1.26], [0, 0.05], red, 'b');
        panel(
          out,
          'basalt',
          F,
          s - w + (L > 2 ? 0.1 : 0),
          s + w - (L > 2 ? 0.1 : 0),
          L > 2 ? 0.46 : 0.36,
          L > 2 ? 1.16 : 1.26,
          L > 2 ? 0.08 : 0.04,
          L > 2 ? grey2 : rgb('80716a'),
        );
      }
    }
    // two guards beside the stair
    if (L > 2)
      for (const s of [-1.75, 1.75]) {
        slab(out, 'stone', Fs[0][0], [s - 0.3, s + 0.3], [0.28, 1.36], [0, 0.06], red, 'b');
        for (const [w, y0, y1, d] of [
          [0.12, 0.32, 0.8, 0.14],
          [0.17, 0.8, 1.05, 0.17],
          [0.08, 1.05, 1.28, 0.16],
        ])
          slab(out, 'stone', Fs[0][0], [s - w, s + w], [y0, y1], [0.05, d], sand2, 'b');
      }
  }
  const n = [1, 3, 9, 9][L],
    E = frame(0, 7.8, 0);
  if (L)
    for (let i = 0; i < n; i++)
      slab(
        out,
        'basalt',
        E,
        [-1.4, 1.4],
        [FOOT, (P * (n - i)) / (n + 1)],
        [(i * 2.7) / n, ((i + 1) * 2.7) / n],
        pave,
        'bu',
      );
  // raised floor of the main hall, inner steps and the balustrade
  if (L < 2) return;
  slab(out, 'stone', frame(0, 0, 0), [-5.7, 5.7], [P, F0], [-7.7, 4], umber, 'ut');
  flat(
    out,
    'stone',
    [
      [-5.7, 4],
      [5.7, 4],
      [5.7, -7.7],
      [-5.7, -7.7],
    ],
    F0,
    pave,
  );
  for (let i = 0; i < 3; i++)
    slab(
      out,
      'basalt',
      frame(0, 4, 0),
      [-1.3, 1.3],
      [P, F0 - ((i + 1) * 0.75) / 4],
      [i * 0.3, (i + 1) * 0.3],
      pave,
      'bu',
    );
  const rail = (F, s0, s1) => {
    slab(out, 'stone', F, [s0, s1], [F0, 2.86], [-0.08, 0.08], sand2, 'u');
    if (L > 2) slab(out, 'stone', F, [s0, s1], [F0, F0 + 0.1], [0.08, 0.2], sand, 'bu');
  };
  for (const side of sides()) {
    if (side.name === 'e') continue;
    for (const [s, half] of side.bays)
      if (side.name === 'w' || Math.abs(at(side.F, s, 0)[2] - 5.55) > 0.1)
        rail(side.F, s - half + 0.3, s + half - 0.3);
  }
  for (const s of [-4.55, -2.55, 2.55, 4.55]) rail(frame(0, 4, 0), s - 0.7, s + 0.7);
}
/** Outer arcades, inner arcades, pillars, ceiling and the shrine front with its door. */
function hall(out, L) {
  if (L < 2) {
    if (L) panel(out, 'stone', frame(0, -7.1, 180), -3.55, 3.55, P, ROOT, 0, deep);
    for (const { F, bays } of sides()) {
      if (L) {
        const l = Math.min(...bays.map(([s, h]) => s - h)),
          r = Math.max(...bays.map(([s, h]) => s + h));
        const run = (list, s0, s1) =>
          wall(
            out,
            'stone',
            F,
            s0,
            s1,
            P,
            ROOT,
            0,
            sand,
            list.map(([s, half, wide]) => ({
              s,
              half: half - 0.34,
              sill: wide ? P : 2.86,
              spring: SPRING,
              rise: wide ? 1.6 : 0.95,
              n: wide ? 4 : 2,
              depth: 0.5,
              back: ['glass', dark],
            })),
          );
        if (bays.length === 2) for (const b of bays) run([b], b[0] - b[1], b[0] + b[1]);
        else run(bays, l, r);
        for (const [s, half, wide] of bays)
          if (!wide) panel(out, 'glass', F, s - 0.52, s + 0.52, 6.02, 6.28, 0.04, dark);
      } else {
        const h = Math.max(...bays.map(([s, w]) => Math.abs(s) + w));
        panel(out, 'stone', F, -h, h, P, CREST, 0, sand);
        panel(out, 'glass', F, -h + 0.5, h - 0.5, 2.8, 5.3, 0.06, rgb('4f423b'));
      }
    }
    return;
  }
  for (const { F, bays, name } of sides())
    for (const [s, half, wide] of bays) {
      const B = move(F, s);
      archBay(
        out,
        L,
        B,
        half,
        wide,
        wide && !(name !== 'e' && at(F, s, 0)[2] > 5) ? CEIL : ROOT,
        sand,
      );
      if (!wide) frieze(out, L, B, 6.15, 0.2);
      if (L > 2) for (const e of [-1, 1]) figure(out, move(F, s + e * half), 0.21);
      slab(out, 'stone', B, [-half, half], [CEIL, ROOT], [-0.16, 0.22], sand2, 'btu');
    }
  // inner arcades
  for (const z of ZS.slice(1, -1))
    for (let i = 0; i + 1 < XS.length; i++)
      archBay(
        out,
        L > 2 ? 3 : 2,
        frame((XS[i] + XS[i + 1]) / 2, z, 0),
        (XS[i + 1] - XS[i]) / 2,
        XS[i + 1] - XS[i] > 2.5,
        CEIL,
        deep,
        { thick: 0.12 },
      );
  for (const x of XS.slice(1, -1))
    for (let i = 0; i + 1 < ZS.length; i++)
      archBay(
        out,
        L > 2 ? 3 : 2,
        frame(x, (ZS[i] + ZS[i + 1]) / 2, 90),
        (ZS[i] - ZS[i + 1]) / 2,
        ZS[i] - ZS[i + 1] > 2.5,
        CEIL,
        deep,
        { thick: 0.12 },
      );
  ZS.forEach((z, i) => {
    for (const x of XS) {
      if (i === 6 && Math.abs(x) < 4) continue;
      pillar(
        out,
        L,
        x,
        z,
        i && (i > 1 || Math.abs(x) < 5) ? F0 : P,
        i < 1 || (i === 1 && Math.abs(x) > 5),
      );
    }
  });
  flat(
    out,
    'stone',
    [
      [-5.7, 7.2],
      [5.7, 7.2],
      [5.7, -7.2],
      [-5.7, -7.2],
    ],
    CEIL,
    deep,
    false,
  );
  // shrine front inside the hall
  const S = frame(0, -7.02, 0);
  slab(out, 'basalt', S, [-3.55, 3.55], [F0, CEIL], [-0.2, 0], grey, 'tu');
  // back edge of the roof, between ceiling and roof, on both sides of the tower
  slab(out, 'stone', S, [-5.55, 5.55], [CEIL, 7.03], [-0.22, 0], slate, 'f');
  slab(out, 'marble', S, [-1.05, 1.05], [F0, 5.5], [0, 0.18], cream, 'bu');
  slab(out, 'glass', S, [-0.55, 0.55], [F0 + 0.35, 4.7], [0.18, 0.22], wood, 'b');
  if (L > 2) {
    slab(out, 'marble', S, [-1.25, 1.25], [5.5, 5.7], [0, 0.34], cream, 'b');
    for (const s of [-0.8, 0.8])
      slab(out, 'marble', S, [s - 0.1, s + 0.1], [F0, 5.4], [0.18, 0.26], brass, 'bu');
  }
  for (const s of [-2.5, 2.5]) {
    const o = { s, half: 0.62, sill: F0 + 0.2, spring: 4.1, rise: 0.6, n: L > 2 ? 10 : 4 };
    archBand(out, 'marble', S, o, 0.16, 0, 0.14, gold);
    panel(out, 'glass', S, s - 0.6, s + 0.6, F0 + 0.2, 4.1, 0.05, wood);
  }
  // Nandi facing the door
  if (L > 2) {
    const N = frame(0, -4.3, 180);
    slab(out, 'marble', N, [-0.35, 0.35], [F0, F0 + 0.18], [-0.6, 0.6], cream, 'u');
    lathe(
      out,
      'marble',
      [0, -4.22],
      [
        [0.3, F0 + 0.18],
        [0.34, F0 + 0.4],
        [0.2, F0 + 0.66],
        [0.05, F0 + 0.72],
      ],
      8,
      cream,
    );
    slab(out, 'marble', N, [-0.12, 0.12], [F0 + 0.4, F0 + 0.86], [0.2, 0.52], cream, '');
  }
}
/** Sloping stone eaves; at a bangla roof the lip bends down. */
function eaves(out, L) {
  const t = 0.1,
    run = (F, pts) => {
      // pts: [s at the wall, s at the lip, lip height]
      for (let i = 0; i + 1 < pts.length; i++) {
        const [a, b] = [pts[i], pts[i + 1]];
        const w = (p, h = 0) => at(F, p[0], ROOT + h, 0.04),
          e = (p, h = 0) => at(F, p[1], p[2] + h, 1.12);
        quad(out, 'roof', w(a, t), w(b, t), e(b, t), e(a, t), [F.n[0], 3, F.n[2]], lip);
        quad(out, 'stone', e(a), e(b), e(b, t), e(a, t), F.n, sand2);
        if (L) quad(out, 'stone', w(a), w(b), e(b), e(a), [-F.n[0], -3, -F.n[2]], deep);
      }
      for (const [p, s] of [
        [pts[0], -1],
        [pts[pts.length - 1], 1],
      ])
        if (L && p[0] === p[1])
          quad(
            out,
            'stone',
            at(F, p[0], ROOT, 0.04),
            at(F, p[0], ROOT + t, 0.04),
            at(F, p[1], p[2] + t, 1.12),
            at(F, p[1], p[2], 1.12),
            F.s.map((v) => v * s),
            sand2,
          );
    };
  for (const { F, half, name } of sides()) {
    const g = half + 1.12,
      dip = L ? 0.28 : 0,
      c = name === 'n' ? 1.55 : name === 's' ? -1.55 : 0,
      hw = name === 'w' ? 2.7 : L ? 2.15 : 0;
    if (!hw) {
      run(F, [
        [-half - 0.04, -g, LIP],
        [half + 0.04, g, LIP],
      ]);
      continue;
    }
    const bend = name === 'w' ? 0 : dip;
    const left = [[-half - 0.04, -g, LIP]],
      right = [[c + hw, c + hw, LIP - bend]];
    if (bend) left.push([c - hw - 0.9, c - hw - 0.9, LIP]);
    left.push([c - hw, c - hw, LIP - bend]);
    if (bend) right.push([c + hw + 0.9, c + hw + 0.9, LIP]);
    right.push([half + 0.04, g, LIP]);
    run(F, left);
    run(F, right);
  }
}
/** Bangla roof: a bent stone vault over a wide arch, a carved field below it and a second vault behind. */
function bangla(out, L, F, big = 0) {
  const n = [4, 6, 10, 18][L],
    curve = (w, y0, y1) =>
      Array.from({ length: n + 1 }, (_, i) => {
        const t = -1 + (2 * i) / n;
        return [
          (w * Math.sin((t * Math.PI) / 2.25)) / Math.sin(Math.PI / 2.25),
          y0 +
            (y1 - y0) *
              ((Math.cos((t * Math.PI) / 2.25) - Math.cos(Math.PI / 2.25)) /
                (1 - Math.cos(Math.PI / 2.25))),
        ];
      });
  const low = curve(2.35, 6.12, 8.2 + big),
    vault = (line, d0, d1, t, fill, back) => {
      for (let i = 0; i < n; i++) {
        const [a, b] = [line[i], line[i + 1]],
          m = (a[0] + b[0]) / 2,
          nn = [F.s[0] * m, 1.2, F.s[2] * m];
        quad(
          out,
          'roof',
          at(F, a[0], a[1] + t, d0),
          at(F, b[0], b[1] + t, d0),
          at(F, b[0], b[1] + t, d1),
          at(F, a[0], a[1] + t, d1),
          nn,
          lip,
        );
        if (L)
          quad(
            out,
            'stone',
            at(F, a[0], a[1], d0),
            at(F, b[0], b[1], d0),
            at(F, b[0], b[1], d1),
            at(F, a[0], a[1], d1),
            neg(nn),
            sand,
          );
        quad(
          out,
          'stone',
          at(F, a[0], fill ?? a[1], d1),
          at(F, b[0], fill ?? b[1], d1),
          at(F, b[0], b[1] + t, d1),
          at(F, a[0], a[1] + t, d1),
          F.n,
          sand2,
        );
        if (back)
          quad(
            out,
            'stone',
            at(F, a[0], back, d0),
            at(F, b[0], back, d0),
            at(F, b[0], b[1] + t, d0),
            at(F, a[0], a[1] + t, d0),
            neg(F.n),
            slate,
          );
      }
      if (L)
        for (const [p, s] of [
          [line[0], -1],
          [line[n], 1],
        ])
          quad(
            out,
            'stone',
            at(F, p[0], p[1], d0),
            at(F, p[0], p[1] + t, d0),
            at(F, p[0], p[1] + t, d1),
            at(F, p[0], p[1], d1),
            F.s.map((v) => v * s),
            sand2,
          );
    };
  vault(low, -0.3, 1.12, 0.12, null, 6.95);
  // field under the vault at the wall
  for (let i = 0; i < n; i++) {
    const cut = (p) => [Math.max(-1.95, Math.min(1.95, p[0])), p[1]],
      [a, b] = [cut(low[i]), cut(low[i + 1])],
      y0 = L > 1 ? CEIL : 6.5;
    if (b[0] - a[0] > 0.01)
      quad(
        out,
        'stone',
        at(F, a[0], Math.min(y0, a[1]), 0.24),
        at(F, b[0], Math.min(y0, b[1]), 0.24),
        at(F, b[0], b[1], 0.24),
        at(F, a[0], a[1], 0.24),
        F.n,
        sand,
      );
  }
  if (!L) return;
  slab(out, 'marble', F, [-1.6, 1.6], [6.62, 6.76], [0.2, 0.34], cream, 'b');
  if (L > 2) {
    for (const s of [-0.95, 0, 0.95])
      slab(out, 'stone', F, [s - 0.36, s + 0.36], [6.92, s ? 7.35 : 7.75], [0.24, 0.3], sand2, 'b');
    for (let i = 1; i < n; i++)
      slab(
        out,
        'stone',
        F,
        [low[i][0] - 0.05, low[i][0] + 0.05],
        [low[i][1] - 0.12, low[i][1] + 0.01],
        [1, 1.08],
        sand2,
        't',
      );
  }
  vault(curve(1.75, 7.3, 8.52 + big), -1.35, -0.3, 0.12, 7, 7);
}
/** Parapet with a lozenge band and the flat roof. */
function roof(out, L) {
  flat(
    out,
    'roof',
    [
      [-5.5, 7.05],
      [5.5, 7.05],
      [5.5, -7.05],
      [-5.5, -7.05],
    ],
    7,
    slate,
  );
  if (!L) return;
  for (const { F, half, name } of sides()) {
    for (const [a, b] of name === 'w'
      ? [
          [-half, -2.4],
          [2.4, half],
        ]
      : [[-half, half]]) {
      slab(
        out,
        'stone',
        F,
        [a, b],
        [ROOT + 0.08, L > 1 && name === 'w' ? CREST - 0.12 : CREST],
        [-0.25, 0],
        slate,
        name === 'w' ? 'u' : L > 1 ? 'ulr' : 'ubtlr',
      );
      if (L > 1)
        slab(
          out,
          'stone',
          F,
          [a, b],
          [CREST - 0.12, CREST + 0.02],
          [-0.3, 0.07],
          lip,
          L > 2 ? '' : 'u',
        );
      if (L < 3) continue;
      const n = Math.round((b - a) / 0.42);
      for (let i = 0; i < n; i++) {
        const s = a + ((i + 0.5) * (b - a)) / n;
        quad(
          out,
          'glass',
          at(F, s - 0.15, 7.3, 0.03),
          at(F, s, 7.16, 0.03),
          at(F, s + 0.15, 7.3, 0.03),
          at(F, s, 7.44, 0.03),
          F.n,
          rgb('5f5751'),
        );
      }
    }
  }
}
/** Stepped plan of the tower as [x, z] around its middle for a scale. */
function plan(L, k) {
  const oct = [
    [
      [0.9, 3.4],
      [2.4, 2.4],
    ],
    [
      [0.9, 3.4],
      [1.8, 3.05],
      [2.42, 2.42],
    ],
    [
      [0.9, 3.4],
      [0.9, 3.1],
      [1.8, 3.1],
      [1.8, 2.7],
      [2.42, 2.7],
      [2.42, 2.42],
    ],
    [
      [0.9, 3.4],
      [0.9, 2.86],
      [1.12, 2.86],
      [1.12, 3.14],
      [1.8, 3.14],
      [1.8, 2.52],
      [2, 2.52],
      [2, 2.74],
      [2.42, 2.74],
      [2.42, 2.42],
    ],
  ][L];
  const face = [
      ...oct
        .slice(0, -1)
        .reverse()
        .map(([x, z]) => [-x, z]),
      ...oct,
    ],
    ring = [];
  for (let q = 0; q < 4; q++)
    for (const [x, z] of face)
      ring.push(q === 0 ? [x, z] : q === 1 ? [z, -x] : q === 2 ? [-x, -z] : [-z, x]);
  return ring.map(([x, z]) => [x * k, z * k + TZ]);
}
/** Skin between plan rings listed as [scale, height, tint]. */
function skin(out, L, rows, slot = 'basalt') {
  for (let j = 0; j + 1 < rows.length; j++) {
    const [k0, y0] = rows[j],
      [k1, y1, tint] = rows[j + 1],
      [A, B] = [plan(L, k0), plan(L, k1)];
    A.forEach((a, i) => {
      const i2 = (i + 1) % A.length,
        a2 = A[i2],
        [b, b2] = [B[i], B[i2]],
        n = [a[1] - a2[1], 0, a2[0] - a[0]],
        l = Math.hypot(n[0], n[2]) || 1,
        m = [(a[0] + a2[0]) / 2, (a[1] + a2[1]) / 2 - TZ],
        r = (n[0] * m[0] + n[2] * m[1]) / l;
      quad(
        out,
        slot,
        [a[0], y0, a[1]],
        [a2[0], y0, a2[1]],
        [b2[0], y1, b2[1]],
        [b[0], y1, b[1]],
        [(n[0] / l) * (y1 - y0), (k0 - k1) * r, (n[2] / l) * (y1 - y0)],
        tint,
      );
    });
  }
}
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
/** Small arched window with three openings under a ribbed canopy on the storey below the spire. */
function lodge(out, L, F, y, k) {
  slab(out, 'marble', F, [-0.72 * k, 0.72 * k], [y, y + 1.36 * k], [-0.05, 0.1], lip, 'bu');
  for (const s of [-0.32, 0, 0.32])
    panel(
      out,
      'glass',
      F,
      (s - 0.11) * k,
      (s + 0.11) * k,
      y + 0.22 * k,
      y + (s ? 0.64 : 0.7) * k,
      0.14,
      dark,
    );
  if (L < 3) return;
  slab(out, 'marble', F, [-0.52 * k, 0.52 * k], [y + 0.74 * k, y + 0.8 * k], [0.1, 0.24], lip, 'b');
  slab(out, 'marble', F, [-0.5 * k, 0.5 * k], [y + 0.08 * k, y + 0.16 * k], [0.1, 0.26], lip, 'b');
  for (const [w, a, b] of [
    [0.42, 0.8, 0.92],
    [0.32, 0.92, 1.02],
    [0.16, 1.02, 1.1],
  ])
    slab(out, 'marble', F, [-w * k, w * k], [y + a * k, y + b * k], [0.1, 0.2], cream, 'bu');
}
/** Shrine tower: moulded foot, panelled wall, eave, storey of small windows, ribbed belly, spire and finial. */
function tower(out, L) {
  const y = (h) => P + h;
  if (!L) {
    skin(out, 0, [
      [1.06, FOOT, far],
      [1, y(6), far],
      [1, y(9.2), far],
      [0.9, y(10.5), far],
      [0.2, y(16), far],
    ]);
    lathe(
      out,
      'marble',
      [0, TZ],
      [
        [0.75, y(16)],
        [0.1, y(17.9)],
      ],
      4,
      slate,
    );
    return;
  }
  skin(
    out,
    L,
    L > 1
      ? [
          [1.13, FOOT, grey],
          [1.13, 0.5, grey],
          [1.08, 0.62, grey2],
          [1.08, 1.15, grey],
          [1.04, 1.3, red],
          [1.04, 1.75, grey],
          [1, 1.95, grey2],
          [1, y(5.6), grey],
        ]
      : [
          [1.1, FOOT, grey],
          [1.06, 1.3, grey],
          [1, 1.9, grey],
          [1, y(5.6), rgb('6f6765')],
        ],
  );
  // eave of the shrine
  skin(out, L, [
    [1, y(5.6), grey],
    [1.13, y(5.72), deep],
    [1.13, y(5.84), lip],
    [1.02, y(6.12), lip],
    [1.02, y(6.22), grey],
    [0.985, y(6.22), grey],
    [0.985, y(7.62), rgb('8a7a72')],
  ]);
  // belly and spire
  const width = (h) =>
    h < 9.2
      ? 1 - ((h - 7.6) / 1.6) * 0.012
      : h < 10.5
        ? 0.988 - ((h - 9.2) / 1.3) * 0.083
        : 0.905 - ((h - 10.5) / 5.5) * 0.705;
  const rows = [],
    ribs = L > 2 ? [12, 18] : L > 1 ? [5, 5] : [2, 3];
  for (const [h0, h1, n] of [
    [7.62, 10.5, ribs[0]],
    [10.5, 16, ribs[1]],
  ])
    for (let i = 0; i < n; i++) {
      const [a, b] = [h0 + ((h1 - h0) * i) / n, h0 + ((h1 - h0) * (i + 1)) / n],
        spire = h0 > 10,
        tint =
          L < 2
            ? far
            : L < 3
              ? mix(grey, red, spire ? 0.3 : 0.4)
              : spire
                ? i % 6 === 2 || i % 6 === 3
                  ? rust
                  : i % 2
                    ? umber
                    : grey
                : i > 7
                  ? rust
                  : i % 2
                    ? umber
                    : grey;
      if (L > 1)
        rows.push(
          [width(a) * (spire ? 1 : 0.965), y(a), deep],
          [width(a) + (spire ? 0.004 : 0.012), y(a + (b - a) * 0.18), tint],
          [width(b) + (spire ? 0.006 : 0.008), y(b - (b - a) * 0.12), tint],
        );
      else rows.push([width(a), y(a), tint]);
    }
  rows.push([0.2, y(16), grey]);
  skin(out, L, [[0.985, y(7.62), grey], ...rows]);
  // ribbed disc and finial
  const s = [0, 8, 10, 20][L];
  lathe(
    out,
    'marble',
    [0, TZ],
    L > 2
      ? [
          [0.72, y(16)],
          [1.02, y(16.08)],
          [1.06, y(16.22)],
          [0.92, y(16.36)],
          [0.6, y(16.44)],
          [0.66, y(16.56)],
          [0.42, y(16.72)],
        ]
      : [
          [0.72, y(16)],
          [1.04, y(16.18)],
          [0.42, y(16.72)],
        ],
    s,
    slate,
    { wave: L > 2 ? (i) => (i % 2 ? 0.94 : 1) : null },
  );
  lathe(
    out,
    'marble',
    [0, TZ],
    L > 2
      ? [
          [0.42, y(16.72)],
          [0.2, y(16.84)],
          [0.3, y(16.98)],
          [0.3, y(17.1)],
          [0.1, y(17.22)],
          [0.2, y(17.34)],
          [0.18, y(17.48)],
          [0.06, y(17.56)],
          [0.09, y(17.66)],
          [0.02, y(17.9)],
        ]
      : [
          [0.42, y(16.72)],
          [0.22, y(17.3)],
          [0.02, y(17.9)],
        ],
    L > 2 ? 10 : 5,
    brass,
  );
  if (L < 2) return;
  for (let q = 0; q < 4; q++) {
    const a = q * 90,
      F = frame(3.4 * Math.sin(a * DEG), TZ + 3.4 * Math.cos(a * DEG), a);
    const up = (s, r) => ({ ...F, o: at(F, s, 0, r - 3.4) });
    lodge(out, L, up(0, 3.36), y(6.24), 1);
    for (const e of [-1, 1]) {
      lodge(out, L, up(e * 1.46, 3.1), y(6.24), 0.6);
      if (L > 2) lodge(out, L, up(e * 2.2, 2.7), y(6.24), 0.3);
    }
    // bands of small figures panels on the wall; the hall hides the front
    if (q === 0) continue;
    for (let r = 0; r < 5; r++)
      for (const e of [-1, 1])
        for (const [s, d, w] of [
          [1.46, L > 2 ? 3.14 : 3.1, 0.24],
          [2.21, L > 2 ? 2.74 : 2.7, 0.17],
        ]) {
          const G = up(e * s, d),
            h = 2.25 + r * 0.92;
          if (L > 2) slab(out, 'stone', G, [-w, w], [h, h + 0.62], [0, 0.05], red, 'b');
          panel(
            out,
            'stone',
            G,
            -w + (L > 2 ? 0.06 : 0),
            w - (L > 2 ? 0.06 : 0),
            h + (L > 2 ? 0.06 : 0),
            h + (L > 2 ? 0.56 : 0.62),
            L > 2 ? 0.08 : 0.04,
            L > 2 ? sand2 : red,
          );
        }
    // niche with balcony in the middle
    const N = up(0, 3.4);
    slab(out, 'stone', N, [-0.62, 0.62], [3.3, 3.5], [0, 0.55], red, 'b');
    slab(out, 'stone', N, [-0.35, 0.35], [2.85, 3.3], [0, 0.3], red, 'bt');
    panel(out, 'glass', N, -0.42, 0.42, 3.5, 4.6, 0.04, deep);
    slab(out, 'stone', N, [-0.8, 0.8], [4.7, 4.84], [0, 0.62], sand2, 'b');
    slab(out, 'stone', N, [-0.55, 0.55], [4.84, 5.5], [0, 0.14], red, 'b');
    if (L > 2) {
      for (const s of [-0.52, 0.52])
        slab(out, 'stone', N, [s - 0.07, s + 0.07], [3.5, 4.7], [0.36, 0.5], sand2, 'tu');
      slab(out, 'stone', N, [-0.2, 0.2], [3.5, 3.95], [0.04, 0.24], sand2, 'bu');
      slab(out, 'stone', N, [-0.12, 0.12], [3.95, 4.28], [0.04, 0.2], sand2, 'bu');
      slab(out, 'stone', N, [-0.34, 0.34], [5.62, 6.4], [0, 0.1], red, 'b');
    }
  }
}
function chhatri(out, L) {
  base(out, L);
  hall(out, L);
  eaves(out, L);
  const [E, N, S] = [frame(0, 7.1, 0), frame(5.55, -1.55, 90), frame(-5.55, -1.55, 270)];
  for (const F of [E, N, S]) bangla(out, L, F);
  roof(out, L);
  tower(out, L);
}
export const buildCloseup = (out) => chhatri(out, 3);
export const buildStreet = (out) => chhatri(out, 2);
export const buildDistrict = (out) => chhatri(out, 1);
export const buildSkyline = (out) => chhatri(out, 0);
