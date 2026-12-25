/**
 * Navalrai Clock Tower, Hyderabad (Sindh): the gate of the old fish and meat market, 1914. A brown-red front with
 * cream dressings, a wide arch over the street, two small gables, half arches under sloping side roofs, a round
 * oriel and a square clock tower with corner pinnacles.
 *
 * Model axes: +Z the front up Jail Road (north), +X to the right as seen from there (west), y 0 the street.
 * Parts and heights are solved from three open photographs; the bricks give the size.
 */
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';

export const surfaces = {
  wall: { graph: 'brick', slot: 'wall', roughness: 0.9, metallic: 0 },
  trim: { graph: 'plaster_lime', slot: 'trim', roughness: 0.86, metallic: 0 },
  roof: { graph: 'concrete_plain', slot: 'roof', roughness: 0.92, metallic: 0 },
  dark: {
    localRef: 'palette:#fefefe',
    name: 'Window openings, clock dials and passages',
    slot: 'window',
    roughness: 0.6,
    metallic: 0.05,
  },
};

const red = rgb('e29383'),
  red2 = rgb('d68b7b'),
  soffit = rgb('b9705f'),
  cream = rgb('ecc9a0'),
  cream2 = rgb('dcb68c'),
  bowlTint = rgb('d6a670'),
  cap = rgb('dcb68c'),
  roofTint = rgb('b3a596'),
  slate = rgb('c79a93'),
  wood = rgb('7d5a50'),
  hollow = rgb('3a2f30'),
  dial = rgb('d9dfe6'),
  dialDark = rgb('2c3440');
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
const FOOT = -1.6;
/** Half widths: whole front, middle part, tower below and above its lower cornice. */
const HALF = 7.3,
  MID = 4.4,
  LOW = 1.85,
  SHAFT = 1.72;
const FRONT = 2.2,
  BACK = -2.2;
/** Heights: main cornice, shoulders, gable tips, tower stages, side roofs at the middle part and at the ends. */
const CORNICE = 5.8,
  SHOULDER = 8.8,
  VALLEY = 8.86,
  TIP = 9.6,
  STAGE = 9.8,
  CLOCK = 11.2,
  CROWN = 12.4,
  EAVE_IN = 7.83,
  EAVE_OUT = 5.65;
const ARCH = { s: 0, half: 2.87, sill: FOOT, spring: 1.84, rise: 2.7, open: true };
/** The parts are drawn in the measure of the photographs. The bricks, 0.24 m from joint to joint, give the true size. */
const SIZE = 1.22,
  DROP = 0.35;
const sized = (out) => ({
  addTriangle: (slot, ref, points, normal, uv, tint) =>
    out.addTriangle(
      slot,
      ref,
      points.map(([x, y, z]) => [x * SIZE, y * SIZE - DROP, z * SIZE]),
      normal,
      uv,
      tint,
    ),
});
const F = frame(0, FRONT, 0),
  B = frame(0, BACK, 180),
  R = (x) => frame(x, 0, 90),
  L = (x) => frame(x, 0, -90);

/** A face in the wall plane with any outline of [s, h] points. */
function sheet(out, slot, G, points, d, tint) {
  for (const t of clip(points)) tri(out, slot, ...t.map(([s, h]) => at(G, s, h, d)), G.n, tint);
}
/** A disc in the wall plane. */
function disc(out, slot, G, s, h, r, d, n, tint) {
  sheet(
    out,
    slot,
    G,
    Array.from({ length: n }, (_, i) => [
      s + r * Math.cos((2 * Math.PI * i) / n),
      h + r * Math.sin((2 * Math.PI * i) / n),
    ]),
    d,
    tint,
  );
}
/** A raised ring in the wall plane. */
function ring(out, slot, G, s, h, r0, r1, d0, d1, n, tint) {
  const p = (i, r, d) =>
    at(G, s + r * Math.cos((2 * Math.PI * i) / n), h + r * Math.sin((2 * Math.PI * i) / n), d);
  for (let i = 0; i < n; i++) {
    const a = (2 * Math.PI * (i + 0.5)) / n,
      o = [G.s[0] * Math.cos(a), Math.sin(a), G.s[2] * Math.cos(a)];
    quad(out, slot, p(i, r0, d1), p(i + 1, r0, d1), p(i + 1, r1, d1), p(i, r1, d1), G.n, tint);
    quad(out, slot, p(i, r1, d0), p(i + 1, r1, d0), p(i + 1, r1, d1), p(i, r1, d1), o, tint);
    quad(out, slot, p(i, r0, d0), p(i + 1, r0, d0), p(i + 1, r0, d1), p(i, r0, d1), neg(o), tint);
  }
}
/** Arch stones of two lengths by turns, standing out from the wall. */
function stones(out, G, line, foot, widths, d, tint) {
  line.forEach(([a, b], i) => {
    const w = widths[i % 2],
      n = (p, q) => {
        const l = Math.hypot(q[0] - p[0], q[1] - p[1]);
        return [-(q[1] - p[1]) / l, (q[0] - p[0]) / l];
      },
      m = n(a, b),
      [c, e] = [
        [b[0] + m[0] * w, b[1] + m[1] * w],
        [a[0] + m[0] * w, a[1] + m[1] * w],
      ],
      dir = (v) => [G.s[0] * v[0], v[1], G.s[2] * v[0]];
    quad(out, 'trim', at(G, ...a, d), at(G, ...b, d), at(G, ...c, d), at(G, ...e, d), G.n, tint);
    for (const [p, q, v] of [
      [e, c, m],
      [a, e, [a[0] - b[0], a[1] - b[1]]],
      [b, c, [b[0] - a[0], b[1] - a[1]]],
      [a, b, neg(m)],
    ])
      quad(
        out,
        'trim',
        at(G, ...p, foot),
        at(G, ...q, foot),
        at(G, ...q, d),
        at(G, ...p, d),
        dir(v),
        tint,
      );
  });
}
/** Points along the great arch and up its sides, in stones of about the same length. */
function archLine(n, from) {
  const p = (t) =>
    t < 0
      ? [-ARCH.half, ARCH.spring + t]
      : t > 1
        ? [ARCH.half, ARCH.spring + 1 - t]
        : [-ARCH.half * Math.cos(Math.PI * t), ARCH.spring + ARCH.rise * Math.sin(Math.PI * t)];
  const out = [];
  for (let i = 0; i < n; i++) out.push([p(i / n), p((i + 1) / n)]);
  for (let y = from; y + 0.3 <= ARCH.spring + 1e-6; y += (ARCH.spring - from) / 5) {
    const q = y + (ARCH.spring - from) / 5;
    out.unshift([
      [-ARCH.half, y],
      [-ARCH.half, q],
    ]);
    out.push([
      [ARCH.half, q],
      [ARCH.half, y],
    ]);
  }
  return out;
}
/** Corner stones by turns long and short on an outer corner; `k` is the side the corner looks to. */
function quoins(out, x, k, h0, h1, z, w) {
  const n = Math.round((h1 - h0) / 0.3);
  for (let i = 0; i < n; i++) {
    const h = h0 + (i * (h1 - h0)) / n,
      l = i % 2 ? w : w * 0.55,
      s = [x, x - k * l].sort((a, b) => a - b);
    slab(
      out,
      'trim',
      F,
      s,
      [h, h + (h1 - h0) / n],
      [z - FRONT, z - FRONT + 0.05],
      cream,
      i % 2 ? 'b' : k > 0 ? 'btur' : 'btul',
    );
  }
}
/** Two pointed windows between small shafts under one cream hood. */
function twin(out, s, detail) {
  if (detail === 2) {
    for (const k of [-0.33, 0.33])
      archBand(
        out,
        'trim',
        F,
        {
          s: s + k,
          half: 0.21,
          sill: 7.25,
          foot: 7.25,
          spring: 7.25,
          rise: 0.42,
          n: 6,
          pointed: true,
        },
        0.3,
        0,
        0.07,
        cream,
      );
    for (const [a, b] of [
      [-0.86, -0.54],
      [-0.12, 0.12],
      [0.54, 0.86],
    ])
      slab(out, 'trim', F, [s + a, s + b], [6.5, 7.25], [0, 0.07], cream, 'btu');
    for (const k of [-0.62, 0, 0.62])
      slab(out, 'trim', F, [s + k - 0.06, s + k + 0.06], [6.5, 7.25], [0.07, 0.13], cream2, 'bu');
    slab(out, 'trim', F, [s - 0.88, s + 0.88], [6.32, 6.5], [0, 0.16], cream2, 'b');
    for (const k of [-0.7, 0, 0.7])
      slab(out, 'trim', F, [s + k - 0.07, s + k + 0.07], [6.14, 6.32], [0, 0.1], cream2, 'bt');
  } else {
    panel(out, 'trim', F, s - 0.84, s + 0.84, 6.36, 7.85, 0.04, cream);
    for (const k of [-0.33, 0.33])
      panel(out, 'dark', F, s + k - 0.2, s + k + 0.2, 6.5, 7.55, 0.08, hollow);
  }
}
/** Small round window with four cream blocks. */
function bullseye(out, G, s, h, detail) {
  disc(out, 'dark', G, s, h, 0.2, 0.04, detail === 2 ? 12 : 6, hollow);
  if (detail < 2) return;
  for (const [x, y] of [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
  ]) {
    const [a, b] = [x ? 0.14 : 0.06, y ? 0.14 : 0.06];
    slab(
      out,
      'trim',
      G,
      [s + x * 0.37 - a, s + x * 0.37 + a],
      [h + y * 0.37 - b, h + y * 0.37 + b],
      [0, 0.05],
      cream,
      'b',
    );
  }
}
/** Middle part: the great arch, main cornice, gables with their roofs. */
function middle(out, detail) {
  const n = detail === 2 ? 20 : detail ? 12 : 6,
    lights = [-3.19, -2.53, 2.53, 3.19].map((s) => ({
      s,
      half: 0.21,
      sill: 6.5,
      spring: 7.25,
      rise: 0.42,
      n: 6,
      pointed: true,
      depth: 0.18,
      back: ['dark', hollow],
      side: ['trim', cream2],
    }));
  wall(out, 'wall', F, -MID, MID, FOOT, CORNICE, 0, red, [
    { ...ARCH, n, depth: FRONT - BACK, side: ['wall', soffit] },
  ]);
  wall(out, 'wall', B, -MID, MID, FOOT, CORNICE, 0, red, [{ ...ARCH, n, depth: 0 }]);
  wall(out, 'wall', F, -MID, MID, CORNICE, 8.1, 0, red, detail === 2 ? lights : []);
  panel(out, 'wall', B, -MID, MID, CORNICE, 8.1, 0, red);
  for (const k of [-1, 1]) {
    const line = [
      [LOW, 8.1],
      [MID, 8.1],
      [MID, SHOULDER],
      [4.05, SHOULDER],
      [2.95, TIP],
      [LOW, VALLEY],
    ].map(([s, h]) => [k * s, h]);
    sheet(out, 'wall', F, line, 0, red);
    sheet(out, 'wall', B, line, 0, red);
    const p = (s, h, z) => [k * s, h, z];
    for (const [a, b] of [
      [
        [LOW, VALLEY],
        [2.95, TIP],
      ],
      [
        [2.95, TIP],
        [4.05, SHOULDER],
      ],
      [
        [4.05, SHOULDER],
        [MID, SHOULDER],
      ],
    ])
      quad(
        out,
        'roof',
        p(...a, BACK),
        p(...b, BACK),
        p(...b, FRONT),
        p(...a, FRONT),
        [0, 1, 0],
        roofTint,
      );
    // Sides of the middle part above the side roofs.
    panel(out, 'wall', k > 0 ? R(MID) : L(-MID), BACK, FRONT, EAVE_IN, SHOULDER, 0, red2);
    twin(out, k * 2.86, detail);
    if (detail) bullseye(out, F, k * 2.95, 8.66, detail);
    if (detail === 2) {
      quoins(out, k * MID, k, CORNICE, SHOULDER - 0.2, FRONT, 0.45);
      quoins(out, k * (MID + 0.17), k, 0, 5.4, FRONT, 0.6);
      slab(
        out,
        'trim',
        F,
        [k * MID - 0.28, k * MID + 0.28].map((s) => s - k * 0.14),
        [SHOULDER - 0.12, SHOULDER + 0.15],
        [-0.3, 0.14],
        cap,
        '',
      );
      // Copings of the gable.
      for (const [a, b] of [
        [
          [LOW + 0.05, VALLEY + 0.03],
          [2.95, TIP],
        ],
        [
          [2.95, TIP],
          [4.05, SHOULDER],
        ],
      ]) {
        const [u, v] = [
            [k * a[0], a[1]],
            [k * b[0], b[1]],
          ],
          t = 0.13;
        quad(
          out,
          'trim',
          at(F, u[0], u[1] - 0.05, 0.1),
          at(F, v[0], v[1] - 0.05, 0.1),
          at(F, v[0], v[1] + t, 0.1),
          at(F, u[0], u[1] + t, 0.1),
          F.n,
          cap,
        );
        quad(
          out,
          'trim',
          at(F, u[0], u[1] + t, -0.25),
          at(F, v[0], v[1] + t, -0.25),
          at(F, v[0], v[1] + t, 0.1),
          at(F, u[0], u[1] + t, 0.1),
          UP,
          cap,
        );
        quad(
          out,
          'trim',
          at(F, u[0], u[1] - 0.05, 0),
          at(F, v[0], v[1] - 0.05, 0),
          at(F, v[0], v[1] - 0.05, 0.1),
          at(F, u[0], u[1] - 0.05, 0.1),
          DOWN,
          cap,
        );
        quad(
          out,
          'trim',
          at(F, u[0], u[1] - 0.05, -0.25),
          at(F, v[0], v[1] - 0.05, -0.25),
          at(F, v[0], v[1] + t, -0.25),
          at(F, u[0], u[1] + t, -0.25),
          neg(F.n),
          cap,
        );
      }
      for (const [m, w] of [
        [1.5, 0.42],
        [3.86, 0.1],
      ])
        slab(out, 'trim', F, [k * m - w, k * m + w], [7.26, 7.32], [0, 0.03], red2, 'b');
      slab(
        out,
        'trim',
        F,
        [k * 3.55 - 0.7, k * 3.55 + 0.7].map((s) => s - k * 0.1),
        [5.02, 5.16],
        [0, 0.05],
        cream,
        'b',
      );
    }
  }
  if (detail === 2) ring(out, 'trim', F, 3.25, 4.5, 0.09, 0.2, 0, 0.05, 12, cream);
  // Main cornice on small blocks.
  slab(out, 'trim', F, [-MID - 0.22, MID + 0.22], [5.62, CORNICE], [0, 0.22], cream2, 'b');
  if (detail === 2) {
    for (let i = 0; i < 30; i++) {
      const s = -MID + 0.075 + i * 0.295;
      slab(out, 'trim', F, [s - 0.075, s + 0.075], [5.42, 5.62], [0, 0.15], cream, 'bt');
    }
    stones(out, F, archLine(31, 0), 0, [0.3, 0.52], 0.06, cream);
    slab(out, 'trim', F, [-0.27, 0.27], [4.56, 5.12], [0, 0.12], cream, 'b');
  } else if (detail) stones(out, F, archLine(10, 0), 0, [0.46, 0.46], 0.06, cream);
  // Roof strip behind the tower.
  flat(
    out,
    'roof',
    [
      [-LOW, BACK],
      [LOW, BACK],
      [LOW, FRONT - 2 * LOW],
      [-LOW, FRONT - 2 * LOW],
    ],
    VALLEY,
    roofTint,
  );
  panel(out, 'wall', B, -LOW, LOW, 8.1, VALLEY, 0, red);
}
/** One sloping side: half arch, three windows that step down with the roof. */
function side(out, k, detail) {
  const inner = MID + 0.02,
    a = 2.1,
    top = 4.45,
    n = detail === 2 ? 10 : 5,
    line = Array.from({ length: n + 1 }, (_, i) => [
      inner + a * Math.sin((Math.PI * i) / 2 / n),
      1.55 + 2.87 * Math.cos((Math.PI * i) / 2 / n),
    ]),
    p = (s, h) => [k * s, h],
    roofAt = (s) => EAVE_IN + ((EAVE_OUT - EAVE_IN) * (s - MID)) / (HALF - MID);
  if (detail) {
    // Wall over and beside the half arch.
    panel(out, 'wall', F, ...[k * MID, k * inner].sort((x, y) => x - y), FOOT, top, 0, red);
    panel(out, 'wall', F, ...[k * (inner + a), k * HALF].sort((x, y) => x - y), FOOT, top, 0, red);
    for (let i = 0; i < n; i++) {
      const [u, v] = [line[i], line[i + 1]];
      quad(
        out,
        'wall',
        at(F, ...p(...u)),
        at(F, ...p(...v)),
        at(F, ...p(v[0], top)),
        at(F, ...p(u[0], top)),
        F.n,
        red,
      );
      quad(
        out,
        'wall',
        at(F, ...p(...u)),
        at(F, ...p(...v)),
        at(F, ...p(...v), -0.9),
        at(F, ...p(...u), -0.9),
        [-k * (v[0] - inner), -1, 0],
        soffit,
      );
      quad(
        out,
        'dark',
        at(F, ...p(u[0], FOOT), -0.9),
        at(F, ...p(v[0], FOOT), -0.9),
        at(F, ...p(...v), -0.9),
        at(F, ...p(...u), -0.9),
        F.n,
        hollow,
      );
    }
    for (const [s, h, v] of [
      [inner, 4.42, k],
      [inner + a, 1.55, -k],
    ])
      quad(
        out,
        'wall',
        at(F, k * s, FOOT),
        at(F, k * s, FOOT, -0.9),
        at(F, k * s, h, -0.9),
        at(F, k * s, h),
        [v, 0, 0],
        soffit,
      );
    sheet(out, 'wall', F, [p(MID, top), p(HALF, top), p(HALF, EAVE_OUT), p(MID, EAVE_IN)], 0, red);
    for (const [s, h] of [
      [4.68, 5.98],
      [5.4, 5.22],
      [6.46, 4.5],
    ]) {
      const o = { s: k * s, half: 0.22, sill: h, spring: h + 0.76, rise: 0.4, n: 6, pointed: true };
      if (detail === 2) {
        archBand(out, 'trim', F, o, 0.13, 0, 0.06, cream);
        slab(out, 'trim', F, [o.s - 0.35, o.s + 0.35], [h - 0.12, h], [0, 0.08], cream2, 'b');
        sheet(
          out,
          'dark',
          F,
          [
            [o.s - 0.22, h],
            [o.s + 0.22, h],
            ...arch(0.22, o.spring, o.rise, 6, true)
              .reverse()
              .map(([x, y]) => [o.s + x, y]),
          ],
          0.03,
          hollow,
        );
      } else {
        panel(out, 'trim', F, o.s - 0.33, o.s + 0.33, h - 0.1, h + 1.2, 0.04, cream);
        panel(out, 'dark', F, o.s - 0.2, o.s + 0.2, h, h + 1.05, 0.08, hollow);
      }
    }
    if (detail === 2) {
      // Arch stones, the pilaster they lean on, the coping of the roof edge.
      const m = Array.from({ length: 13 }, (_, i) => [
          inner + a * Math.sin((Math.PI * i) / 24),
          1.55 + 2.87 * Math.cos((Math.PI * i) / 24),
        ]),
        pairs = m.slice(1).map((q, i) => (k > 0 ? [p(...m[i]), p(...q)] : [p(...q), p(...m[i])]));
      stones(out, F, pairs, 0, [0.28, 0.42], 0.06, cream);
      slab(
        out,
        'trim',
        F,
        [k * (MID + 0.1) - 0.22, k * (MID + 0.1) + 0.22],
        [0, 3.9],
        [0.05, 0.3],
        cream2,
        'b',
      );
      slab(
        out,
        'trim',
        F,
        [k * (MID + 0.1) - 0.3, k * (MID + 0.1) + 0.3],
        [3.9, 4.12],
        [0, 0.4],
        cream,
        'b',
      );
    }
  } else {
    sheet(
      out,
      'wall',
      F,
      [p(MID, FOOT), p(HALF, FOOT), p(HALF, EAVE_OUT), p(MID, EAVE_IN)],
      0,
      red,
    );
    sheet(
      out,
      'dark',
      F,
      [p(inner, 0), p(inner + a, 0), p(inner + a, 1.55), p(inner + a * 0.72, 3.5), p(inner, 4.42)],
      0.05,
      hollow,
    );
  }
  sheet(out, 'wall', B, [p(MID, FOOT), p(HALF, FOOT), p(HALF, EAVE_OUT), p(MID, EAVE_IN)], 0, red2);
  panel(out, 'wall', k > 0 ? R(HALF) : L(-HALF), BACK, FRONT, FOOT, EAVE_OUT, 0, red2);
  const q = (s, d, z) => [k * s, roofAt(s) + d, z];
  if (detail) {
    const [e, z0, z1] = [HALF + 0.12, BACK - 0.1, FRONT + 0.12];
    quad(
      out,
      'roof',
      q(MID, 0.14, z0),
      q(e, 0.14, z0),
      q(e, 0.14, z1),
      q(MID, 0.14, z1),
      UP,
      roofTint,
    );
    quad(
      out,
      'trim',
      q(MID, -0.02, z1),
      q(e, -0.02, z1),
      q(e, 0.14, z1),
      q(MID, 0.14, z1),
      F.n,
      cap,
    );
    quad(
      out,
      'trim',
      q(MID, -0.02, z0),
      q(e, -0.02, z0),
      q(e, 0.14, z0),
      q(MID, 0.14, z0),
      B.n,
      cap,
    );
    quad(
      out,
      'trim',
      q(e, -0.02, z0),
      q(e, -0.02, z1),
      q(e, 0.14, z1),
      q(e, 0.14, z0),
      [k, 0, 0],
      cap,
    );
    quad(
      out,
      'trim',
      q(MID, -0.02, z0),
      q(e, -0.02, z0),
      q(e, -0.02, z1),
      q(MID, -0.02, z1),
      DOWN,
      cap,
    );
    for (const [u, v] of [
      [z0, BACK],
      [FRONT, z1],
    ])
      quad(
        out,
        'trim',
        q(MID, -0.02, u),
        q(MID, -0.02, v),
        q(MID, 0.14, v),
        q(MID, 0.14, u),
        [-k, 0, 0],
        cap,
      );
  } else
    quad(
      out,
      'roof',
      q(MID, 0, BACK),
      q(HALF, 0, BACK),
      q(HALF, 0, FRONT),
      q(MID, 0, FRONT),
      UP,
      roofTint,
    );
}
/** Half round oriel over the arch, on a ribbed bowl. */
function oriel(out, detail) {
  const n = detail === 2 ? 14 : detail ? 7 : 4,
    turn = (profile, slot, tint, sides = n) => {
      for (let j = 0; j + 1 < profile.length; j++)
        for (let i = 0; i < sides; i++) {
          const [a, b] = [i, i + 1].map((q) => (Math.PI * q) / sides - Math.PI / 2),
            m = (a + b) / 2,
            [[r0, y0], [r1, y1]] = [profile[j], profile[j + 1]],
            v = (t, r, y) => at(F, r * Math.sin(t), y, r * Math.cos(t));
          quad(
            out,
            slot,
            v(a, r0, y0),
            v(b, r0, y0),
            v(b, r1, y1),
            v(a, r1, y1),
            [Math.sin(m) * (y1 - y0), r0 - r1, Math.cos(m) * (y1 - y0)],
            tint,
          );
        }
    };
  turn(
    detail
      ? [
          [0.06, 5.84],
          [0.42, 5.9],
          [0.74, 6.05],
          [0.89, 6.18],
          [0.93, 6.26],
        ]
      : [
          [0.3, 5.84],
          [0.93, 6.26],
        ],
    'trim',
    bowlTint,
  );
  turn(
    [
      [0.93, 6.26],
      [1.02, 6.3],
      [1.02, 6.4],
      [0.9, 6.42],
    ],
    'trim',
    cream2,
  );
  turn(
    [
      [0.9, 6.42],
      [0.9, 8.1],
    ],
    'trim',
    cream,
  );
  turn(
    detail
      ? [
          [0.9, 8.1],
          [1.03, 8.18],
          [1.03, 8.3],
          [0.95, 8.34],
          [0.8, 8.54],
          [0.4, 8.7],
          [0.01, 8.74],
        ]
      : [
          [0.9, 8.1],
          [1.03, 8.22],
          [0.01, 8.74],
        ],
    'trim',
    cream2,
  );
  if (!detail) return;
  // Knob under the bowl, in front of the cornice.
  if (detail === 2)
    turn(
      [
        [0.05, 5.42],
        [0.15, 5.52],
        [0.16, 5.7],
        [0.3, 5.86],
      ].map(([r, y]) => [r + 0.12, y]),
      'trim',
      cream2,
      8,
    );
  for (const w of [-48, 0, 48]) {
    const G = frame(0.9 * Math.sin(w * DEG), FRONT + 0.9 * Math.cos(w * DEG), w),
      o = { s: 0, half: w ? 0.15 : 0.25, sill: 6.72, spring: 7.4, rise: 0.38, n: 6, pointed: true };
    sheet(
      out,
      'dark',
      G,
      [
        [-o.half, o.sill],
        [o.half, o.sill],
        ...arch(o.half, o.spring, o.rise, detail === 2 ? 6 : 2, true).reverse(),
      ],
      0.05,
      hollow,
    );
    if (detail === 2) archBand(out, 'trim', G, o, 0.07, -0.05, 0.09, cream2);
  }
}
/** Clock tower over the middle of the front. */
function tower(out, detail) {
  const c = FRONT - LOW,
    faces = [0, 90, 180, 270].map(
      (d) => (r) => frame(r * Math.sin(d * DEG), c + r * Math.cos(d * DEG), d),
    ),
    box = (slot, r, h0, h1, tint, top = false) => {
      for (const f of faces) panel(out, slot, f(r), -r, r, h0, h1, 0, tint);
      if (top)
        flat(
          out,
          slot,
          [
            [-r, c - r],
            [r, c - r],
            [r, c + r],
            [-r, c + r],
          ],
          h1,
          tint,
        );
    },
    ledge = (slot, r0, r1, h, tint, up) => {
      for (const f of faces)
        quad(
          out,
          slot,
          at(f(r0), -r0, h),
          at(f(r0), r0, h),
          at(f(r1), r1, h),
          at(f(r1), -r1, h),
          up ? UP : DOWN,
          tint,
        );
    },
    band = (r0, r, r1, h0, h1, tint) => {
      ledge('trim', r0, r, h0, tint, false);
      box('trim', r, h0, h1, tint);
      ledge('trim', r1, r, h1, tint, true);
    };
  // Lower stage: its front is one with the wall of the middle part.
  panel(out, 'wall', F, -LOW, LOW, 8.1, STAGE, 0, red);
  for (const i of [1, 2, 3]) panel(out, 'wall', faces[i](LOW), -LOW, LOW, 8.4, STAGE, 0, red);
  band(LOW, LOW + 0.16, SHAFT, STAGE + 0.2, 10.34, cream2);
  if (detail === 2) {
    for (const f of faces)
      for (let i = 0; i < 13; i++)
        slab(
          out,
          'trim',
          f(LOW),
          [-1.74 + i * 0.29 - 0.07, -1.74 + i * 0.29 + 0.07],
          [STAGE, STAGE + 0.2],
          [0, 0.1],
          cream,
          'bt',
        );
    for (const k of [-1, 1]) {
      quoins(out, k * LOW, k, 8.95, STAGE, FRONT, 0.36);
      bullseye(out, F, k * 0.98, 9.25, detail);
    }
  } else if (detail) for (const k of [-1, 1]) bullseye(out, F, k * 0.98, 9.25, detail);
  box('wall', LOW, STAGE, STAGE + 0.2, detail ? red : cream);
  box('wall', SHAFT, 10.34, CROWN, red);
  for (const f of faces) {
    const G = f(SHAFT);
    if (detail) {
      ring(out, 'trim', G, 0, CLOCK, 0.58, 0.9, 0, 0.08, detail === 2 ? 24 : 10, cream);
      disc(out, 'dark', G, 0, CLOCK, 0.6, 0.03, detail === 2 ? 24 : 10, dial);
      ring(out, 'dark', G, 0, CLOCK, 0.53, 0.585, 0.03, 0.065, detail === 2 ? 24 : 10, dialDark);
    } else disc(out, 'trim', G, 0, CLOCK, 0.88, 0.05, 6, cream);
    if (detail === 2)
      for (let i = 0; i < 12; i++) {
        const a = (i * Math.PI) / 6,
          [u, v] = [Math.sin(a), Math.cos(a)],
          e = 0.04;
        sheet(
          out,
          'dark',
          G,
          [
            [u * 0.3 - v * e, v * 0.3 + u * e],
            [u * 0.3 + v * e, v * 0.3 - u * e],
            [u * 0.52 + v * e, v * 0.52 - u * e],
            [u * 0.52 - v * e, v * 0.52 + u * e],
          ].map(([x, y]) => [x, y + CLOCK]),
          0.065,
          dialDark,
        );
      }
  }
  // Round shafts on the corners, crown with slots, pinnacles, low pyramid roof.
  const corners = [
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, 1],
  ];
  if (detail)
    for (const [x, z] of corners)
      lathe(
        out,
        'trim',
        [x * SHAFT, c + z * SHAFT],
        detail === 2
          ? [
              [0.17, 10.34],
              [0.17, 10.46],
              [0.13, 10.5],
              [0.12, 12.05],
              [0.21, CROWN],
            ]
          : [
              [0.13, 10.34],
              [0.13, CROWN],
            ],
        detail === 2 ? 10 : 4,
        cream,
      );
  band(SHAFT, 1.98, 1.8, CROWN, 12.62, cream2);
  box('trim', 1.8, 12.62, 13.0, cream);
  ledge('trim', 1.3, 1.8, 13.0, cream2, true);
  if (detail === 2)
    for (const f of faces)
      for (const s of [-0.5, 0, 0.5])
        panel(out, 'dark', f(1.8), s - 0.13, s + 0.13, 12.72, 12.88, 0.03, hollow);
  const slope = faces.map((f) => [at(f(1.5), -1.5, 13.03), at(f(1.5), 1.5, 13.03)]);
  slope.forEach(([a, b], i) => {
    const n = faces[i](1).n;
    tri(out, 'roof', a, b, [0, 15.9, c], [n[0], 0.5, n[2]], slate);
  });
  if (detail) {
    for (const [x, z] of corners) {
      const [u, w] = [x * 1.62, c + z * 1.62],
        n = detail === 2 ? 8 : 4;
      lathe(
        out,
        'trim',
        [u, w],
        [
          [0.38, 12.62],
          [0.38, 13.12],
          [0.43, 13.16],
          [0.43, 13.26],
          [0.33, 13.3],
        ],
        n,
        cream,
      );
      lathe(
        out,
        'roof',
        [u, w],
        [
          [0.33, 13.3],
          [0.07, 14.3],
          [0.09, 14.32],
          [0.01, 14.6],
        ],
        n,
        slate,
      );
    }
    // Dark dormers in the roof.
    for (const f of faces) {
      const G = f(0.95),
        o = { s: 0, half: 0.18, sill: 14.2, spring: 14.56, rise: 0.18, n: 8 };
      slab(out, 'roof', G, [-0.26, 0.26], [14.08, 14.7], [-0.35, 0], wood, 'b');
      sheet(
        out,
        'roof',
        G,
        [
          [-0.26, 14.7],
          [0.26, 14.7],
          [0, 14.94],
        ],
        0,
        wood,
      );
      for (const k of [-1, 1])
        quad(
          out,
          'roof',
          at(G, k * 0.26, 14.7),
          at(G, 0, 14.94),
          at(G, 0, 14.94, -0.5),
          at(G, k * 0.26, 14.7, -0.35),
          [G.s[0] * k * 0.6, 1, G.s[2] * k * 0.6],
          slate,
        );
      sheet(
        out,
        'dark',
        G,
        [
          [-0.18, 14.2],
          [0.18, 14.2],
          ...arch(o.half, o.spring, o.rise, detail === 2 ? 8 : 4).reverse(),
        ],
        0.03,
        hollow,
      );
    }
    lathe(
      out,
      'trim',
      [0, c],
      [
        [0.12, 15.62],
        [0.13, 15.9],
        [0.01, 16.2],
      ],
      6,
      cream2,
    );
  } else
    for (const [x, z] of corners)
      lathe(
        out,
        'roof',
        [x * 1.62, c + z * 1.62],
        [
          [0.38, 13.0],
          [0.01, 14.5],
        ],
        4,
        slate,
      );
}
function gate(out, detail) {
  middle(out, detail);
  for (const k of [-1, 1]) side(out, k, detail);
  oriel(out, detail);
  tower(out, detail);
}
export function buildMaster(out) {
  gate(sized(out), 2);
}
export function buildDistrict(out) {
  gate(sized(out), 1);
}
export function buildSkyline(out) {
  gate(sized(out), 0);
}
