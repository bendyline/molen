/**
 * Takht Sri Patna Sahib (Takht Sri Harmandir Ji), Patna: the white marble-faced gurdwara of the 1950s. Two like
 * fronts to the north and south with square corner towers under ribbed domes, a bowed roof pavilion between them,
 * a wing with oriels to the west, and on the east side a tall block and the main tower with the great dome.
 *
 * Model axes: +Z north to the entrance court, +X west (to the right as seen from the court), y 0 the marble court.
 * Plan and heights were solved from five open photographs and scaled by an open height raster
 * (reference-rights/open-review.md).
 */
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';

export const surfaces = {
  wall: { graph: 'stone_marble', slot: 'wall', roughness: 0.78, metallic: 0 },
  trim: { graph: 'plaster_lime', slot: 'trim', roughness: 0.82, metallic: 0 },
  dome: { graph: 'plaster_lime', slot: 'roof', roughness: 0.78, metallic: 0 },
  deck: { graph: 'concrete_plain', slot: 'roof', roughness: 0.92, metallic: 0 },
  paving: { graph: 'stone_marble', slot: 'foundation', roughness: 0.74, metallic: 0 },
  gold: { graph: 'metal_painted', slot: 'trim', roughness: 0.5, metallic: 0.2 },
};

const white = rgb('efece4'),
  marble = rgb('e6e1d6'),
  shade = rgb('d3cec3'),
  soffit = rgb('dedacf'),
  domeTint = rgb('ebe7dd'),
  rib = rgb('cfcac0'),
  line = rgb('45474f'),
  pane = rgb('585d62'),
  dim = rgb('8f8f8c'),
  louver = rgb('dcd9d2'),
  deckTint = rgb('c9c4b8'),
  floor = rgb('dcd6cb'),
  gold = rgb('c39a4a'),
  orange = rgb('d9722e'),
  sign = rgb('8fa0ae'),
  iron = rgb('8e9298');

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
const FOOT = -2.2,
  LINE = 4.75,
  E1 = 9.55,
  E2 = 13.6,
  TOP = 18.7,
  MAIN = 23.1;
const MZ = 0.65,
  MID = 3.95;

/** Walls of the two lower storeys, in order around the house with the outside on the left of the way [x, z]. */
const PLAN = [
  [-6.55, 17.4],
  [-1, 17.4],
  [-1, 16.2],
  [8.9, 16.2],
  [8.9, 17.4],
  [14.4, 17.4],
  [14.4, 11.9],
  [12.9, 11.9],
  [12.9, 9.4],
  [15.8, 9.4],
  [15.8, -8.1],
  [12.9, -8.1],
  [12.9, -10.6],
  [14.4, -10.6],
  [14.4, -16.1],
  [8.9, -16.1],
  [8.9, -14.9],
  [-1, -14.9],
  [-1, -16.1],
  [-6.55, -16.1],
  [-6.55, -9.1],
  [-14.8, -9.1],
  [-14.8, 10.4],
  [-6.55, 10.4],
];
/** Wall frame from a to b, left to right as seen from outside; s runs from 0 to len. */
function span(a, b, y = 0) {
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]),
    s = [(b[0] - a[0]) / len, 0, (b[1] - a[1]) / len];
  return { F: { o: [a[0], y, a[1]], s, n: [-s[2], 0, s[0]] }, len };
}
/** The plan grown by d with square corners. */
const grow = (ring, d) =>
  ring.map((p, i) => {
    const a = span(ring[(i + ring.length - 1) % ring.length], p).F.n,
      b = span(p, ring[(i + 1) % ring.length]).F.n;
    return [p[0] + d * (a[0] + b[0]), p[1] + d * (a[2] + b[2])];
  });
const square = (x, z, h) => [
  [x - h, z + h],
  [x + h, z + h],
  [x + h, z - h],
  [x - h, z - h],
];

/** Deep eave on a plan: coved underside, thin edge, flat top; `rise` bows the middle of each side upward. */
function eave(out, ring, y, over, lv, rise = 0) {
  const rim = grow(ring, over),
    n = rise ? (lv > 1 ? 8 : 4) : 1,
    up = (t) => (rise ? rise * Math.max(0, 1 - ((t - 0.5) / 0.32) ** 2) : 0);
  ring.forEach((a, i) => {
    const j = (i + 1) % ring.length,
      b = ring[j],
      A = rim[i],
      B = rim[j],
      N = span(a, b).F.n,
      p = (P, Q, t, h) => [P[0] + (Q[0] - P[0]) * t, h, P[1] + (Q[1] - P[1]) * t];
    for (let k = 0; k < n; k++) {
      const t = k / n,
        u = (k + 1) / n,
        [g, h] = [y + up(t), y + up(u)];
      if (lv)
        quad(
          out,
          'trim',
          p(a, b, t, g - 0.55),
          p(a, b, u, h - 0.55),
          p(A, B, u, h - 0.14),
          p(A, B, t, g - 0.14),
          [N[0] * 0.4, -1, N[2] * 0.4],
          soffit,
        );
      else
        quad(
          out,
          'trim',
          p(a, b, t, g - 0.2),
          p(a, b, u, h - 0.2),
          p(A, B, u, h - 0.2),
          p(A, B, t, g - 0.2),
          DOWN,
          soffit,
        );
      quad(
        out,
        'trim',
        p(A, B, t, g - 0.2),
        p(A, B, u, h - 0.2),
        p(A, B, u, h),
        p(A, B, t, g),
        N,
        shade,
      );
      if (rise) {
        quad(
          out,
          'trim',
          p(A, B, t, g),
          p(A, B, u, h),
          p(a, b, u, h + 0.25),
          p(a, b, t, g + 0.25),
          [N[0] * 0.2, 1, N[2] * 0.2],
          white,
        );
        if (up(t) + up(u) > 0) {
          quad(
            out,
            'wall',
            p(a, b, t, y - 0.6),
            p(a, b, u, y - 0.6),
            p(a, b, u, h + 0.25),
            p(a, b, t, g + 0.25),
            N,
            white,
          );
          quad(
            out,
            'trim',
            p(a, b, t, y + 0.2),
            p(a, b, u, y + 0.2),
            p(a, b, u, h + 0.25),
            p(a, b, t, g + 0.25),
            neg(N),
            white,
          );
        }
      }
    }
  });
  if (!rise) flat(out, 'deck', rim, y, deckTint);
}
/** Pairs of scrolled brackets under an eave. */
function brackets(out, F, s0, s1, y, over, step) {
  const n = Math.max(1, Math.round((s1 - s0) / step));
  for (let i = 0; i < n; i++)
    for (const g of [-0.22, 0.22]) {
      const s = s0 + ((i + 0.5) * (s1 - s0)) / n + g,
        w = 0.06,
        P = [
          [-0.92, 0],
          [-0.74, 0.16],
          [-0.46, over * 0.62],
          [-0.16, over * 0.74],
        ];
      for (let k = 0; k < 3; k++) {
        const [a, b] = [P[k], P[k + 1]];
        quad(
          out,
          'trim',
          at(F, s - w, y + a[0], a[1]),
          at(F, s + w, y + a[0], a[1]),
          at(F, s + w, y + b[0], b[1]),
          at(F, s - w, y + b[0], b[1]),
          [F.n[0], -0.8, F.n[2]],
          white,
        );
        for (const m of [-1, 1])
          quad(
            out,
            'trim',
            at(F, s + m * w, y + a[0], a[1]),
            at(F, s + m * w, y + b[0], b[1]),
            at(F, s + m * w, y - 0.2, b[1] * 0.4),
            at(F, s + m * w, y - 0.2, 0),
            F.s.map((v) => v * m),
            soffit,
          );
      }
    }
}
/** Gilt spire on a dome. */
function spire(out, p, y, h, lv) {
  const r = h * 0.1;
  if (lv > 1)
    lathe(
      out,
      'gold',
      p,
      [
        [r * 1.1, y],
        [r * 1.5, y + h * 0.12],
        [r * 0.5, y + h * 0.24],
        [r * 1.2, y + h * 0.36],
        [r * 0.4, y + h * 0.48],
        [r * 0.9, y + h * 0.58],
        [r * 0.3, y + h * 0.7],
        [0.01, y + h],
      ],
      8,
      gold,
    );
  else
    lathe(
      out,
      'gold',
      p,
      [
        [r * 1.3, y],
        [r * 0.9, y + h * 0.5],
        [0.01, y + h],
      ],
      lv ? 5 : 3,
      gold,
    );
}
/** Ribbed dome with a collar of lotus leaves, a flat lotus on the crown and a spire up to `tip`. */
function dome(out, p, r, y, top, tip, lv, ribs = 16) {
  const h = top - y,
    n = lv > 1 ? ribs * 2 : lv ? 16 : 8;
  const body =
    lv > 1
      ? [
          [0.94, 0],
          [0.99, 0.12],
          [1, 0.27],
          [0.97, 0.42],
          [0.89, 0.58],
          [0.74, 0.74],
          [0.53, 0.87],
          [0.3, 0.96],
          [0.16, 1],
        ]
      : lv
        ? [
            [0.94, 0],
            [1, 0.26],
            [0.92, 0.54],
            [0.62, 0.83],
            [0.16, 1],
          ]
        : [
            [0.96, 0],
            [0.98, 0.35],
            [0.7, 0.78],
            [0.12, 1],
          ];
  lathe(
    out,
    'dome',
    p,
    body.map(([q, t]) => [q * r, y + t * h]),
    n,
    domeTint,
    lv > 1 ? { wave: (i) => (i % 2 ? 0.955 : 1.01) } : {},
  );
  if (lv > 1) {
    lathe(
      out,
      'dome',
      p,
      [
        [r * 1.03, y - 0.05],
        [r * 1.07, y + h * 0.1],
        [r * 0.99, y + h * 0.27],
      ],
      n,
      rib,
      { wave: (i) => (i % 2 ? 0.98 : 1.02) },
    );
    lathe(
      out,
      'dome',
      p,
      [
        [r * 0.5, y + h * 0.88],
        [r * 0.34, y + h * 0.98],
        [r * 0.18, y + h * 1.06],
        [r * 0.12, y + h * 1.2],
        [0.01, y + h * 1.2],
      ],
      16,
      rib,
      { wave: (i) => (i % 2 ? 0.92 : 1.04) },
    );
  } else if (lv)
    lathe(
      out,
      'dome',
      p,
      [
        [r * 0.44, y + h * 0.92],
        [r * 0.12, y + h * 1.18],
      ],
      8,
      rib,
    );
  if (tip) spire(out, p, y + h * (lv ? 1.17 : 0.98), tip - y - h * (lv ? 1.17 : 0.98), lv);
}
/** Bulb of a parapet, or with `big` the corner urn of a tower. */
function bulb(out, p, y, r, h, lv) {
  if (lv > 1)
    lathe(
      out,
      'trim',
      p,
      [
        [r * 0.6, y],
        [r * 0.45, y + h * 0.22],
        [r, y + h * 0.42],
        [r * 0.8, y + h * 0.64],
        [0.01, y + h],
      ],
      6,
      white,
    );
  else
    lathe(
      out,
      'trim',
      p,
      [
        [r * 0.8, y],
        [r * 0.95, y + h * 0.5],
        [0.01, y + h],
      ],
      4,
      white,
    );
}
function parapet(out, a, b, y, lv, h = 0.5) {
  const { F, len } = span(a, b);
  slab(out, 'trim', F, [0, len], [y, y + h], [-0.22, 0], white, 'u');
  if (!lv) return;
  const n = Math.round(len / (lv > 1 ? 0.62 : 1.3));
  for (let i = 0; i < n; i++) {
    const q = at(F, ((i + 0.5) * len) / n, 0, -0.11);
    bulb(out, [q[0], q[2]], y + h, lv > 1 ? 0.2 : 0.26, 0.75, lv);
  }
}
/** Open roof kiosk on four piers with a small ribbed dome; `tip` is the height of its spire. */
function kiosk(out, p, y, tip, lv, w = 0.62) {
  const h = tip - y,
    e = y + h * 0.5;
  if (lv > 1) {
    slab(out, 'trim', frame(...p, 0), [-w, w], [y, y + h * 0.18], [-w, w], white, 'u');
    for (const i of [-1, 1])
      for (const k of [-1, 1])
        slab(
          out,
          'trim',
          frame(p[0] + i * (w - 0.12), p[1] + k * (w - 0.12), 0),
          [-0.12, 0.12],
          [y + h * 0.18, e],
          [-0.12, 0.12],
          white,
          'tu',
        );
    for (const d of [0, 90, 180, 270]) {
      const F = frame(...p, d);
      wall(out, 'trim', F, -w, w, e - 0.42, e, w, white, [
        {
          s: 0,
          half: w - 0.24,
          sill: e - 0.42,
          spring: e - 0.4,
          rise: 0.26,
          n: 3,
          pointed: 'cusp',
          depth: 0.2,
          back: null,
          open: true,
        },
      ]);
    }
  } else
    lathe(
      out,
      'trim',
      p,
      [
        [w * 1.25, y],
        [w * 1.25, e],
      ],
      4,
      lv ? shade : white,
    );
  const c = square(...p, w);
  if (lv > 1) eave(out, c, e + 0.12, 0.3, 0);
  else
    lathe(
      out,
      'trim',
      p,
      [
        [w * 1.8, e],
        [w * 0.9, e + 0.2],
      ],
      4,
      white,
    );
  dome(out, p, w * 0.92, e + 0.12, e + h * 0.27, tip, Math.min(lv, 1), 8);
}

/** Pierced balcony front with a base plate on brackets. */
function balcony(out, F, s, half, y, lv) {
  const d = 0.55;
  slab(out, 'trim', F, [s - half, s + half], [y, y + 0.82], [0, d], white, lv ? 'bu' : 'blru');
  if (!lv) return;
  slab(out, 'trim', F, [s - half - 0.1, s + half + 0.1], [y - 0.14, y], [0, d + 0.1], shade, 'b');
  if (lv > 1) {
    const n = Math.round(half * 3);
    for (let i = 0; i < n; i++) {
      const c = s - half + 0.15 + ((i + 0.5) * (2 * half - 0.3)) / n,
        w = (half - 0.15) / n - 0.05;
      for (const [q0, q1] of [
        [0.16, 0.38],
        [0.44, 0.66],
      ])
        panel(out, 'trim', F, c - w, c + w, y + q0, y + q1, d + 0.012, dim);
    }
    for (const g of [-1, 1])
      slab(
        out,
        'trim',
        F,
        [s + g * (half - 0.25) - 0.08, s + g * (half - 0.25) + 0.08],
        [y - 0.55, y - 0.14],
        [0, 0.32],
        white,
        'bt',
      );
  }
}
/** Oriel: balcony, slender posts, scalloped heads, eave and ribbed half dome. */
function oriel(out, F, s, half, y, lv) {
  const d = 0.75,
    e = y + 2.35;
  if (!lv) {
    slab(out, 'trim', F, [s - half, s + half], [y, y + 0.85], [0, d], white, 'bu');
    panel(out, 'wall', F, s - half * 0.8, s + half * 0.8, y + 0.85, e - 0.2, 0.03, dim);
    slab(
      out,
      'trim',
      F,
      [s - half - 0.15, s + half + 0.15],
      [e - 0.25, e + 0.45],
      [0, d + 0.15],
      shade,
      'bu',
    );
    return;
  }
  balcony(out, F, s, half, y, lv);
  panel(out, 'wall', F, s - half * 0.7, s + half * 0.7, y + 0.8, e - 0.3, 0.02, pane);
  const post = (q, dep) =>
    slab(
      out,
      'trim',
      F,
      [q - 0.06, q + 0.06],
      [y + 0.82, e - 0.1],
      [dep - 0.12, dep],
      white,
      'btu',
    );
  for (const g of [-1, 1]) post(s + g * (half - 0.08), 0.55);
  if (lv > 1) {
    const k = half > 1 ? 3 : 2,
      f = (2 * half - 0.16) / k;
    if (k > 2) for (const g of [-0.5, 0.5]) post(s + g * f, 0.55);
    wall(
      out,
      'trim',
      F,
      s - half,
      s + half,
      e - 0.55,
      e,
      0.56,
      white,
      Array.from({ length: k }, (_, i) => ({
        s: s - half + 0.08 + (i + 0.5) * f,
        half: f / 2 - 0.05,
        sill: e - 0.55,
        spring: e - 0.5,
        rise: 0.3,
        n: 3,
        pointed: 'cusp',
        depth: 0.1,
        back: null,
        open: true,
      })),
    );
    for (const g of [-1, 1]) {
      const G = {
        o: at(F, s + g * half, 0, 0),
        s: g > 0 ? neg(F.n) : F.n,
        n: F.s.map((v) => v * g),
      };
      if (g > 0) panel(out, 'trim', G, -0.56, 0, e - 0.45, e, 0, white);
      else panel(out, 'trim', G, 0, 0.56, e - 0.45, e, 0, white);
    }
  }
  slab(out, 'trim', F, [s - half - 0.22, s + half + 0.22], [e, e + 0.1], [0, d + 0.12], shade, 'b');
  /* the half dome: a ribbed cap that runs back into the wall */
  const n = lv > 1 ? 10 : 6,
    prof =
      lv > 1
        ? [
            [1, 0],
            [0.97, 0.3],
            [0.78, 0.6],
            [0.4, 0.78],
          ]
        : [
            [1, 0],
            [0.8, 0.55],
            [0.3, 0.75],
          ];
  const p = (i, [r, h]) => {
    const a = (Math.PI * i) / n;
    return at(
      F,
      s - Math.cos(a) * half * r * (lv > 1 && i % 2 ? 0.96 : 1),
      e + 0.1 + h,
      Math.sin(a) * d * r,
    );
  };
  for (let j = 0; j + 1 < prof.length; j++)
    for (let i = 0; i < n; i++) {
      const m = ((i + 0.5) * Math.PI) / n;
      quad(
        out,
        'trim',
        p(i, prof[j]),
        p(i + 1, prof[j]),
        p(i + 1, prof[j + 1]),
        p(i, prof[j + 1]),
        F.s.map((v, q) => -v * Math.cos(m) + F.n[q] * Math.sin(m) + (q === 1 ? 0.8 : 0)),
        i % 2 && lv > 1 ? shade : white,
      );
    }
  tri(
    out,
    'trim',
    at(F, s - half * 0.4, e + 0.1 + prof[prof.length - 1][1], 0.02),
    at(F, s + half * 0.4, e + 0.1 + prof[prof.length - 1][1], 0.02),
    at(F, s, e + 0.1 + prof[prof.length - 1][1], d * 0.4),
    UP,
    shade,
  );
}

/** Bays of the two lower storeys. An opening list for wall() plus what stands before it. */
const N_ARCH = (lv) => (lv > 1 ? 5 : 3);
function bays(out, F, s0, s1, list, lv, y0 = FOOT) {
  const low = [],
    high = [];
  for (const { s, kind } of list) {
    const big = kind === 'oriel' && list.length === 3 && s === list[1].s;
    if (lv) {
      const half = big ? 1.15 : 0.86;
      low.push({
        s,
        half,
        sill: 0.05,
        spring: 2.15,
        rise: 1.05,
        n: N_ARCH(lv),
        pointed: lv > 1 ? 'cusp' : true,
        depth: 0.32,
        back: ['wall', shade],
        side: ['trim', shade],
      });
      if (kind !== 'oriel')
        high.push({
          s,
          half: 0.95,
          sill: LINE + 0.25,
          spring: 6.9,
          rise: 1.15,
          n: N_ARCH(lv),
          pointed: lv > 1 ? 'cusp' : true,
          depth: 0.3,
          back: ['wall', shade],
          side: ['trim', shade],
        });
      else if (!big)
        high.push({
          s,
          half: 1.12,
          sill: LINE + 0.3,
          spring: 7.3,
          rise: 1.1,
          n: N_ARCH(lv),
          pointed: lv > 1 ? 'cusp' : true,
          depth: 0.25,
          back: ['wall', white],
          side: ['trim', shade],
        });
    }
  }
  wall(out, 'wall', F, s0, s1, y0, LINE, 0, marble, low);
  wall(out, 'wall', F, s0, s1, LINE, E1, 0, white, high);
  if (lv)
    slab(
      out,
      'trim',
      F,
      [s0, s1],
      [LINE - 0.07, LINE + 0.07],
      [0, 0.05],
      line,
      lv > 1 ? 'b' : 'btu',
    );
  else panel(out, 'trim', F, s0, s1, LINE - 0.09, LINE + 0.09, 0.03, line);
  for (const { s, kind } of list) {
    const big = kind === 'oriel' && list.length === 3 && s === list[1].s,
      half = big ? 1.15 : 0.86;
    if (!lv) {
      panel(out, 'wall', F, s - half * 0.75, s + half * 0.75, 0.1, 2.7, 0.03, dim);
      if (kind === 'oriel') oriel(out, F, s, big ? 1.2 : 0.95, 5.1, 0);
      else {
        panel(out, 'wall', F, s - 0.6, s + 0.6, 5.8, 7.6, 0.03, dim);
        balcony(out, F, s, 1.05, 5.05, 0);
      }
      continue;
    }
    /* door or window in the niche: leaves with narrow panes and a pierced fan */
    const D = -0.3;
    panel(out, 'wall', F, s - half * 0.82, s + half * 0.82, 0.06, 2.02, D, big ? white : pane);
    if (big)
      for (let i = 0; i < 4; i++)
        panel(
          out,
          'wall',
          F,
          s - 0.82 + i * 0.44,
          s - 0.52 + i * 0.44,
          0.75,
          1.85,
          D + 0.015,
          pane,
        );
    if (lv > 1) {
      plate(
        out,
        'trim',
        F,
        { s, half: half * 0.8, sill: 2.15, spring: 2.3, rise: 0.72, n: 6 },
        D + 0.015,
        dim,
      );
      if (!big)
        for (const g of [-half * 0.82, 0, half * 0.82])
          slab(
            out,
            'trim',
            F,
            [s + g - 0.05, s + g + 0.05],
            [0.06, 2.05],
            [D, D + 0.06],
            white,
            'btu',
          );
      slab(
        out,
        'trim',
        F,
        [s - half * 0.88, s + half * 0.88],
        [2.02, 2.16],
        [D, D + 0.08],
        white,
        'b',
      );
      archBand(
        out,
        'trim',
        F,
        { s, half: half + 0.02, sill: 2, foot: 0, spring: 2.15, rise: 1.07, n: 5, pointed: 'cusp' },
        0.16,
        0,
        0.07,
        white,
      );
      /* carved field over the arch */
      for (const [q0, q1, r0, r1] of [
        [-1.25, 1.25, 3.62, 3.7],
        [-1.33, -1.25, 0.3, 3.7],
        [1.25, 1.33, 0.3, 3.7],
      ])
        slab(out, 'trim', F, [s + q0, s + q1], [r0, r1], [0, 0.04], shade, 'bu');
    }
    if (kind === 'oriel') {
      if (!big) {
        slab(out, 'trim', F, [s - 0.62, s + 0.62], [3.82, 4.4], [0, 0.05], white, 'bu');
        panel(out, 'wall', F, s - 0.54, s + 0.54, 3.89, 4.33, 0.06, pane);
      }
      oriel(out, F, s, big ? 1.25 : 0.95, 5.1, lv);
    } else {
      plate(
        out,
        'wall',
        F,
        { s, half: 0.72, sill: 5.85, spring: 6.9, rise: 0.72, n: lv > 1 ? 8 : 4 },
        D + 0.03,
        pane,
      );
      if (lv > 1) {
        for (const g of [-0.72, 0, 0.72])
          slab(
            out,
            'trim',
            F,
            [s + g - 0.05, s + g + 0.05],
            [5.85, 6.95],
            [D, D + 0.08],
            white,
            'btu',
          );
        slab(out, 'trim', F, [s - 0.76, s + 0.76], [6.85, 6.97], [D, D + 0.09], white, 'b');
        archBand(
          out,
          'trim',
          F,
          { s, half: 0.97, sill: 6.2, foot: 6.2, spring: 6.9, rise: 1.17, n: 5, pointed: 'cusp' },
          0.16,
          0,
          0.07,
          white,
        );
      }
      balcony(out, F, s, 1.05, 5.05, lv);
    }
  }
}
/** Flat arched field without reveals. */
function plate(out, slot, F, o, d, tint) {
  const top = arch(o.half, o.spring, o.rise, o.n, o.pointed);
  for (let i = 0; i + 1 < top.length; i++)
    quad(
      out,
      slot,
      at(F, o.s + top[i][0], o.sill, d),
      at(F, o.s + top[i + 1][0], o.sill, d),
      at(F, o.s + top[i + 1][0], top[i + 1][1], d),
      at(F, o.s + top[i][0], top[i][1], d),
      F.n,
      tint,
    );
}
/** Corner piers of ashlar and slim engaged columns beside them. */
function piers(out, F, s0, s1, y0, y1, w = 0.75) {
  for (const [a, b, c] of [
    [s0, s0 + w, s0 + w + 0.12],
    [s1 - w, s1, s1 - w - 0.12],
  ]) {
    slab(out, 'wall', F, [a, b], [y0, y1], [0, 0.09], y1 > LINE + 1 ? white : marble, 'bu');
    const p = at(F, c, 0, 0);
    lathe(
      out,
      'trim',
      [p[0], p[2]],
      [
        [0.17, y0],
        [0.13, y0 + 0.5],
        [0.13, y1 - 0.5],
        [0.2, y1 - 0.2],
      ],
      6,
      white,
    );
  }
}

/** One of the four corner towers above the main eave, with its dome. */
function tower(out, x, z, lv) {
  const h = 2.3,
    ring = square(x, z, h);
  ring.forEach((a, i) => {
    const { F, len } = span(a, ring[(i + 1) % 4]),
      s = len / 2;
    if (!lv) {
      panel(out, 'wall', F, 0, len, E1, E2, 0, white);
      panel(out, 'wall', F, s - 0.62, s + 0.62, 10.1, 12.4, 0.03, louver);
      return;
    }
    wall(out, 'wall', F, 0, len, E1, E2, 0, white, [
      {
        s,
        half: 0.92,
        sill: 10,
        spring: 11.75,
        rise: 1.15,
        n: N_ARCH(lv),
        pointed: lv > 1 ? 'cusp' : true,
        depth: 0.22,
        back: ['wall', shade],
        side: ['trim', shade],
      },
    ]);
    plate(
      out,
      'trim',
      F,
      { s, half: 0.68, sill: 10.12, spring: 11.75, rise: 0.8, n: lv > 1 ? 8 : 4, pointed: true },
      -0.18,
      louver,
    );
    if (lv > 1) {
      for (let k = 0; k < 9; k++)
        for (const g of [-0.33, 0.33])
          slab(
            out,
            'trim',
            F,
            [s + g - 0.27, s + g + 0.27],
            [10.2 + k * 0.17, 10.27 + k * 0.17],
            [-0.18, -0.13],
            soffit,
            'blru',
          );
      archBand(
        out,
        'trim',
        F,
        { s, half: 0.94, sill: 11, foot: 10, spring: 11.75, rise: 1.17, n: 5, pointed: 'cusp' },
        0.15,
        0,
        0.06,
        white,
      );
      piers(out, F, 0, len, E1, E2 - 0.55, 0.5);
      brackets(out, F, -0.35, len + 0.35, E2 - 0.35, 0.9, 2.6);
    }
  });
  eave(out, ring, E2, 0.95, lv, lv ? 0.85 : 0);
  flat(out, 'deck', square(x, z, h + (lv ? 0 : 0.3)), E2 + 0.25, deckTint);
  dome(out, [x, z], 2.42, E2 + (lv ? 0.75 : 0.2), 18.1, 20.85, lv, 16);
  if (lv)
    lathe(
      out,
      'dome',
      [x, z],
      [
        [2.45, E2 + 0.2],
        [2.45, E2 + 0.8],
        [2.2, E2 + 0.85],
      ],
      lv > 1 ? 16 : 8,
      white,
    );
  if (lv)
    for (const [px, pz] of square(x, z, h + 0.25)) {
      bulb(out, [px, pz], E2 + 0.12, 0.36, 1.45, lv);
      if (lv > 1) spire(out, [px, pz], E2 + 1.45, 0.7, 1);
    }
}
/** Bowed pavilion with cusped arches on the roof, in the middle of a front. */
function pavilion(out, F, lv) {
  const w = 1.95,
    d0 = -1.6,
    d1 = 0.85,
    y = E1,
    t = 12.75;
  if (!lv) {
    slab(out, 'trim', F, [-w, w], [y, t], [d0, d1], white, 'u');
    panel(out, 'wall', F, -1.6, 1.6, 10.5, 12, d1 + 0.02, dim);
  } else {
    slab(out, 'trim', F, [-w, w], [y, y + 0.85], [d0, d1], white, 'u');
    const front = [-1.2, 0, 1.2].map((s) => ({
      s,
      half: 0.52,
      sill: y + 0.85,
      spring: 11.7,
      rise: 0.75,
      n: N_ARCH(lv),
      pointed: lv > 1 ? 'cusp' : true,
      depth: 0.24,
      back: null,
    }));
    wall(out, 'trim', F, -w, w, y + 0.85, t, d1, white, front);
    for (const g of [-1, 1]) {
      const G = { o: at(F, g * w, 0, 0), s: g > 0 ? neg(F.n) : F.n, n: F.s.map((v) => v * g) },
        c = g > 0 ? -(d0 + d1) / 2 : (d0 + d1) / 2;
      wall(
        out,
        'trim',
        G,
        Math.min(...(g > 0 ? [-d1, -d0] : [d0, d1])),
        Math.max(...(g > 0 ? [-d1, -d0] : [d0, d1])),
        y + 0.85,
        t,
        0,
        white,
        [
          {
            s: c,
            half: 0.7,
            sill: y + 0.85,
            spring: 11.75,
            rise: 0.55,
            n: N_ARCH(lv),
            pointed: lv > 1 ? 'cusp' : true,
            depth: 0.24,
            back: null,
          },
        ],
      );
    }
    const B = { o: at(F, 0, 0, d0), s: neg(F.s), n: neg(F.n) };
    panel(out, 'trim', B, -w, w, y + 0.85, t, 0, white);
    /* inside: back wall, side backs, floor and the inner faces of the front */
    panel(out, 'trim', F, -w, w, y + 0.85, t, d0 + 0.05, shade);
    const I = { o: at(F, 0, 0, d1 - 0.24), s: neg(F.s), n: neg(F.n) };
    wall(
      out,
      'trim',
      I,
      -w,
      w,
      y + 0.85,
      t,
      0,
      shade,
      front.map((o) => ({ ...o, s: -o.s, depth: 0 })),
    );
    const q = [
      [-w, d0],
      [w, d0],
      [w, d1],
      [-w, d1],
    ]
      .map(([s, d]) => at(F, s, 0, d))
      .map((p) => [p[0], p[2]]);
    flat(out, 'trim', q, t - 0.05, soffit, false);
  }
  slab(out, 'trim', F, [-w - 0.35, w + 0.35], [t, t + 0.12], [d0 - 0.2, d1 + 0.45], shade, '');
  /* curved roof */
  const n = lv > 1 ? 10 : lv ? 6 : 4,
    H = 1.15,
    line = Array.from({ length: n + 1 }, (_, i) => [
      -(w + 0.25) + (i * 2 * (w + 0.25)) / n,
      H * Math.sqrt(Math.max(0, 1 - (-1 + (2 * i) / n) ** 2)),
    ]);
  for (let i = 0; i < n; i++) {
    const [a, b] = [line[i], line[i + 1]],
      s = (a[0] + b[0]) / 2,
      ridge = (d0 + d1) / 2,
      p = (l, k, d) => at(F, l[0], t + 0.12 + l[1] * k, d);
    for (const [e, m] of [
      [d1 + 0.32, 1],
      [d0 - 0.1, -1],
    ]) {
      quad(
        out,
        'trim',
        p(a, 0, e),
        p(b, 0, e),
        p(b, 0.72, e - m * 0.12),
        p(a, 0.72, e - m * 0.12),
        F.n.map((v) => v * m),
        white,
      );
      quad(
        out,
        'trim',
        p(a, 0.72, e - m * 0.12),
        p(b, 0.72, e - m * 0.12),
        p(b, 1, ridge),
        p(a, 1, ridge),
        F.s.map((v, k) => v * s * 0.4 + F.n[k] * m * 0.3 + (k === 1 ? 1 : 0)),
        domeTint,
      );
    }
  }
  const c = at(F, 0, 0, (d0 + d1) / 2);
  spire(out, [c[0], c[2]], t + 0.12 + H, 14.65 - t - 0.05 - H + 0.25, lv);
  if (lv)
    for (const g of [-1, 1]) {
      const p = at(F, g * (w + 0.05), 0, d1 + 0.1);
      bulb(out, [p[0], p[2]], t + 0.12, 0.2, 0.7, lv);
    }
}

/** Main tower and the tall east block. */
function core(out, lv) {
  const X = -5.75,
    h = 4.9,
    ring = square(X, MZ, h);
  /* shaft with niches under the bowed eave */
  ring.forEach((a, i) => {
    const { F, len } = span(a, ring[(i + 1) % 4]),
      mid = len / 2;
    if (!lv) {
      panel(out, 'wall', F, 0, len, E1, MAIN, 0, white);
      for (const g of [-3, 0, 3])
        panel(out, 'wall', F, mid + g - 0.7, mid + g + 0.7, 19.6, 21.6, 0.03, dim);
      return;
    }
    const niche = (g, sill, half = 0.78) => ({
      s: mid + g,
      half,
      sill,
      spring: sill + 1.55,
      rise: 0.85,
      n: N_ARCH(lv),
      pointed: lv > 1 ? 'cusp' : true,
      depth: 0.25,
      back: ['wall', shade],
      side: ['trim', shade],
    });
    wall(
      out,
      'wall',
      F,
      0,
      len,
      E1,
      14.6,
      0,
      white,
      [-3, 0, 3].map((g) => niche(g, 10.6)),
    );
    wall(
      out,
      'wall',
      F,
      0,
      len,
      14.6,
      TOP + 0.4,
      0,
      white,
      [-3, 0, 3].map((g) => niche(g, 14.9)),
    );
    wall(
      out,
      'wall',
      F,
      0,
      len,
      TOP + 0.4,
      MAIN,
      0,
      white,
      [-3, 0, 3].map((g) => niche(g, TOP + 0.5)),
    );
    for (const g of [-3.2, 3.2])
      panel(out, 'wall', F, mid + g - 0.55, mid + g + 0.55, 21.95, 22.35, 0.03, pane);
    if (lv > 1) {
      piers(out, F, 0, len, TOP + 0.4, MAIN - 0.6, 0.55);
      brackets(out, F, 0.2, len - 0.2, MAIN - 0.35, 1, 1.6);
      for (const g of [-3, 0, 3])
        for (const y of [14.9, TOP + 0.5])
          plate(
            out,
            'wall',
            F,
            { s: mid + g, half: 0.5, sill: y + 0.05, spring: y + 1.5, rise: 0.5, n: 6 },
            -0.22,
            y > 16 ? shade : pane,
          );
    }
  });
  eave(out, ring, MAIN, 1.1, lv, lv ? 1.1 : 0);
  flat(out, 'deck', square(X, MZ, h + (lv ? 0 : 0.4)), MAIN + 0.25, deckTint);
  lathe(
    out,
    'dome',
    [X, MZ],
    [
      [4.45, MAIN + 0.2],
      [4.45, 24.5],
      [4.1, 24.55],
    ],
    lv > 1 ? 32 : lv ? 16 : 8,
    white,
  );
  dome(out, [X, MZ], 4.45, 24.45, 31.1, 35.9, lv, 24);
  for (const [x, z] of square(X, MZ, h + 0.1))
    if (lv) kiosk(out, [x, z], MAIN + 0.1, MAIN + 3.7, lv, 0.75);

  /* tall block on the east side with two more storeys */
  const B = [
    [-14.8, 10.4],
    [-8.4, 10.4],
    [-8.4, -9.1],
    [-14.8, -9.1],
  ];
  B.forEach((a, i) => {
    const { F, len } = span(a, B[(i + 1) % 4]);
    if (i === 1) {
      panel(out, 'wall', F, 0, 4.9, E1, TOP, 0, white);
      panel(out, 'wall', F, len - 4.9, len, E1, TOP, 0, white);
      return;
    }
    const at0 = i === 3 ? [2.6, 6.2, 9.75, 13.3, 16.9] : [len / 2];
    wall(
      out,
      'wall',
      F,
      0,
      len,
      E1,
      TOP,
      0,
      white,
      lv
        ? at0.map((s) => ({
            s,
            half: 0.85,
            sill: 10.5,
            spring: 12.1,
            rise: 0.8,
            n: N_ARCH(lv),
            pointed: lv > 1 ? 'cusp' : true,
            depth: 0.4,
            back: ['wall', pane],
            side: ['trim', shade],
          }))
        : [],
    );
    for (const s of at0) {
      if (!lv) panel(out, 'wall', F, s - 0.75, s + 0.75, 10.5, 12.7, 0.03, dim);
      else balcony(out, F, s, 0.95, 9.85, lv);
      oriel(out, F, s, 0.95, 14.1, lv);
    }
    if (lv > 1) {
      piers(out, F, 0, len, E1, TOP - 0.5);
      brackets(out, F, 0.2, len - 0.2, TOP - 0.35, 1, 1.7);
    }
  });
  eave(out, B, TOP, 1.1, lv);
  /* terrace round the tower on the same height, on brackets */
  for (const m of [1, -1]) {
    const z0 = MZ + m * 4.9,
      z1 = MZ + m * 8.1,
      a = m > 0 ? [-8.4, z1] : [-0.8, z1],
      b = m > 0 ? [-0.8, z1] : [-8.4, z1],
      F = span(a, b).F,
      q = [
        [-8.4, z0],
        [-0.8, z0],
        [-0.8, z1],
        [-8.4, z1],
      ];
    slab(out, 'trim', F, [0, 7.6], [TOP - 0.45, TOP], [-3.2, 0], white, 'bt');
    flat(out, 'deck', q, TOP, deckTint);
    if (lv > 1) brackets(out, { ...F, o: at(F, 0, 0, -3.2) }, 0.3, 7.3, TOP - 0.45, 2.4, 1.8);
    parapet(out, a, b, TOP, lv);
    const k = [-1.6, MZ + m * 7.4];
    if (lv) kiosk(out, k, TOP, 23, lv, 0.8);
    else
      lathe(
        out,
        'trim',
        k,
        [
          [0.9, TOP],
          [1, 21.4],
          [0.1, 22.8],
        ],
        4,
        white,
      );
    for (const x of [-13.1, -9.3]) {
      const p = [x, m > 0 ? 9.6 : -8.3];
      if (lv) kiosk(out, p, TOP, 22.2, lv, 0.7);
      else if (x < -10)
        lathe(
          out,
          'trim',
          p,
          [
            [0.9, TOP],
            [0.9, 20.9],
            [0.1, 22],
          ],
          4,
          white,
        );
    }
    parapet(
      out,
      ...(m > 0
        ? [
            [-14.9, 10.6],
            [-8.4, 10.6],
          ]
        : [
            [-8.4, -9.3],
            [-14.9, -9.3],
          ]),
      TOP,
      lv,
    );
    /* two flights of stairs against the side of the tower */
    if (lv)
      for (const [y0, y1] of [
        [15.9, 19.3],
        [10.1, 13.4],
      ]) {
        const n = lv > 1 ? 10 : 4;
        const G = frame(0, z0, m > 0 ? 0 : 180),
          sx = m > 0 ? 1 : -1;
        for (let i = 0; i < n; i++) {
          const x0 = -6.6 + (i * 7) / n,
            x1 = -6.6 + ((i + 1) * 7) / n,
            y = y0 + ((y1 - y0) * (i + 1)) / n,
            S = [Math.min(x0 * sx, x1 * sx), Math.max(x0 * sx, x1 * sx)];
          slab(out, 'trim', G, S, [y - (y1 - y0) / n - 0.25, y], [0, 1.05], white, 'b');
          if (lv > 1)
            for (const g of [S[0] + 0.1, (S[0] + S[1]) / 2])
              slab(out, 'gold', G, [g, g + 0.05], [y, y + 0.9], [0.95, 1], iron, 'btu');
          if (lv > 1)
            quad(
              out,
              'gold',
              at(G, x0 * sx, y0 + ((y1 - y0) * i) / n + 0.95, 1),
              at(G, x1 * sx, y + 0.95, 1),
              at(G, x1 * sx, y + 0.87, 1),
              at(G, x0 * sx, y0 + ((y1 - y0) * i) / n + 0.87, 1),
              G.n,
              iron,
            );
        }
      }
  }
  if (lv) {
    parapet(out, [-14.9, -9.2], [-14.9, 10.5], TOP, lv);
    /* two balconies on the west side of the tower */
    const W = frame(X + h, MZ, 90);
    for (const y of [13.4, 19.3]) {
      slab(out, 'trim', W, [-5.9, 5.9], [y - 0.3, y], [0, 1.55], white, 'b');
      if (lv > 1) brackets(out, W, -4.6, 4.6, y - 0.25, 1.5, 1.9);
      slab(out, 'gold', W, [-5.9, 5.9], [y + 0.9, y + 1], [1.45, 1.52], iron, 'b');
      if (lv > 1)
        for (let s = -5.9; s < 5.95; s += 0.295)
          slab(out, 'gold', W, [s - 0.02, s + 0.02], [y, y + 0.9], [1.47, 1.51], iron, 'btu');
      for (const g of [-5.85, 5.85]) {
        slab(out, 'gold', W, [g - 0.04, g + 0.04], [y + 0.9, y + 1], [0, 1.52], iron, 'b');
        for (let d = 0.12; d < 1.5; d += 0.33)
          slab(
            out,
            'gold',
            W,
            [g - 0.02, g + 0.02],
            [y, y + 0.9],
            [d - 0.02, d + 0.02],
            iron,
            'tu',
          );
      }
    }
  }
}

function banner(out, F, lv) {
  slab(out, 'trim', F, [-2.95, 2.95], [E1 - 0.05, E1 + 0.72], [1.05, 1.2], sign, lv ? 'u' : 'bu');
  if (lv > 1)
    for (let i = 0; i < 22; i++)
      panel(
        out,
        'gold',
        F,
        -2.7 + i * 0.248,
        -2.55 + i * 0.248,
        E1 + 0.16 + (i % 3) * 0.03,
        E1 + 0.52,
        1.215,
        gold,
      );
}

function takht(out, lv) {
  /* marble court on the mapped outline */
  const court = [
    [20.8, 46.6],
    [21.2, -0.6],
    [18.6, -7.1],
    [18.8, -20.5],
    [-9.4, -20.8],
    [-14.9, -15.5],
    [-17.75, -8.6],
    [-17.2, 10.3],
    [-11.8, 33.2],
    [-6.6, 35.4],
    [-5.9, 46.7],
  ];
  prism(out, 'paving', court, FOOT, 0.02, floor);
  if (lv > 1)
    for (const [a, b] of [
      [
        [7.4, 46.5],
        [7.4, 18],
      ],
      [
        [-6, 40],
        [20.8, 40],
      ],
      [
        [-9.5, 27],
        [20.9, 27],
      ],
    ]) {
      const { F, len } = span(a, b);
      slab(out, 'paving', F, [0, len], [0, 0.035], [-0.1, 0.1], rgb('b98d6c'), 'bflru');
    }

  PLAN.forEach((a, i) => {
    const b = PLAN[(i + 1) % PLAN.length],
      { F, len } = span(a, b),
      list =
        len > 15
          ? [2.1, 5.45, 8.75, 12.05, 15.4].map((s, k) => ({
              s: (s * len) / 17.5,
              kind: k % 2 ? 'arch' : 'oriel',
            }))
          : len > 9
            ? [-3.35, 0, 3.35].map((s) => ({ s: len / 2 + s, kind: s ? 'arch' : 'oriel' }))
            : len > 5
              ? [
                  {
                    s: len > 6.5 && len < 7.5 ? (a[1] + b[1] > 0 ? 4.25 : 2.75) : len / 2,
                    kind: 'oriel',
                  },
                ]
              : [];
    if (len > 5) bays(out, F, 0, len, list, lv);
    else {
      panel(out, 'wall', F, 0, len, FOOT, LINE, 0, marble);
      panel(out, 'wall', F, 0, len, LINE, E1, 0, white);
      if (lv) slab(out, 'trim', F, [0, len], [LINE - 0.07, LINE + 0.07], [0, 0.05], line, 'b');
    }
    if (lv > 1) {
      if (len > 5 && len < 9) {
        piers(out, F, 0, len, 0, LINE - 0.07);
        piers(out, F, 0, len, LINE + 0.07, E1 - 0.6);
      } else if (len > 9)
        for (const s of [0.45, len - 0.45])
          piers(out, F, s - 0.45, s + 0.45, LINE + 0.07, E1 - 0.6, 0.3);
      if (len > 2) brackets(out, F, 0.25, len - 0.25, E1 - 0.3, 1.1, 1.65);
    }
  });
  eave(out, PLAN, E1, 1.15, lv);

  for (const x of [11.75, -3.95]) for (const z of [14.55, -13.25]) tower(out, x, z, lv);
  core(out, lv);
  const N = frame(MID, 16.2, 0),
    S = frame(MID, -14.9, 180),
    W = frame(15.8, MZ, 90);
  for (const F of [N, S, W]) {
    pavilion(out, F, lv);
    const w = F === W ? 7.6 : 5.6;
    for (const [s0, s1] of [
      [-w, -2.4],
      [2.4, w],
    ]) {
      const a = at(F, s0, 0, 0.9),
        b = at(F, s1, 0, 0.9);
      parapet(out, [a[0], a[2]], [b[0], b[2]], E1, lv);
    }
  }
  banner(out, N, lv);
  for (const z of [MZ + 8.5, MZ - 8.5]) {
    if (lv) kiosk(out, [15.4, z], E1, 13.4, lv, 0.72);
    else
      lathe(
        out,
        'trim',
        [15.4, z],
        [
          [1, E1],
          [1, 12],
          [0.1, 13.2],
        ],
        4,
        white,
      );
  }

  /* small domed house beside the south front */
  const K = [-12, -14.4];
  lathe(
    out,
    'wall',
    K,
    [
      [3, FOOT],
      [3, 4],
    ],
    8,
    marble,
  );
  if (lv) {
    lathe(
      out,
      'trim',
      K,
      [
        [3, 3.95],
        [3.55, 4.25],
        [3.55, 4.4],
        [2.7, 4.5],
      ],
      8,
      white,
    );
    for (let i = 0; i < 8; i++) {
      const F = frame(...K, i * 45);
      plate(
        out,
        'trim',
        F,
        { s: 0, half: 0.7, sill: 0.1, spring: 2, rise: 0.75, n: 4, pointed: true },
        3 * Math.cos(Math.PI / 8) + 0.03,
        i % 2 ? shade : pane,
      );
    }
  } else
    lathe(
      out,
      'trim',
      K,
      [
        [3.5, 4],
        [3.5, 4.4],
        [2.7, 4.5],
      ],
      8,
      white,
    );
  lathe(
    out,
    'dome',
    K,
    [
      [2.75, 4.4],
      [2.75, 5],
    ],
    lv > 1 ? 20 : 8,
    white,
  );
  dome(out, K, 2.95, 4.95, 8.9, 11.7, lv, 18);

  /* the two flag poles wrapped in orange cloth */
  for (const p of [
    [18, 15.2],
    [-11.5, 14.85],
  ]) {
    lathe(
      out,
      'wall',
      p,
      [
        [1.2, 0],
        [1.2, 0.2],
        [1, 0.3],
        [1, 1.2],
        [1.2, 1.3],
        [1.2, 1.45],
        [0.2, 1.45],
      ],
      lv ? 6 : 4,
      marble,
    );
    lathe(
      out,
      'gold',
      p,
      [
        [0.24, 1.4],
        [0.2, 20],
        [0.13, 37.6],
      ],
      lv > 1 ? 8 : 4,
      orange,
    );
    lathe(
      out,
      'gold',
      p,
      [
        [0.1, 37.6],
        [0.3, 38.1],
        [0.01, 39.2],
      ],
      4,
      gold,
    );
    if (lv)
      tri(
        out,
        'gold',
        [p[0], 37.4, p[1]],
        [p[0], 36.2, p[1]],
        [p[0] + 1.2, 36, p[1] - 0.6],
        [0.4, 0, 1],
        orange,
      );
    if (lv)
      tri(
        out,
        'gold',
        [p[0], 37.4, p[1]],
        [p[0], 36.2, p[1]],
        [p[0] + 1.2, 36, p[1] - 0.6],
        [-0.4, 0, -1],
        orange,
      );
  }
}

/** The house in a few plain bodies for the far view. */
function far(out) {
  prism(
    out,
    'paving',
    [
      [20.8, 46.6],
      [21.2, -0.6],
      [18.7, -20.5],
      [-9.4, -20.8],
      [-17.5, 0],
      [-11.8, 33.2],
      [-5.9, 46.7],
    ],
    FOOT,
    0.02,
    floor,
  );
  const box = (x0, x1, z0, z1, y0, y1, over = 0.9, tint = white) => {
    const r = [
      [x0, z1],
      [x1, z1],
      [x1, z0],
      [x0, z0],
    ];
    prism(out, 'wall', r, y0, y1 - 0.3, tint, { top: false });
    prism(out, 'trim', grow(r, over), y1 - 0.3, y1, soffit, { topSlot: 'deck', topTint: deckTint });
  };
  prism(
    out,
    'wall',
    [
      [-6.55, 17.2],
      [14.4, 17.2],
      [14.4, 9.4],
      [15.8, 9.4],
      [15.8, -8.1],
      [14.4, -8.1],
      [14.4, -15.9],
      [-6.55, -15.9],
      [-6.55, -9.1],
      [-14.8, -9.1],
      [-14.8, 10.4],
      [-6.55, 10.4],
    ],
    FOOT,
    E1 - 0.3,
    rgb('e2ded5'),
    { top: false },
  );
  prism(
    out,
    'trim',
    [
      [-7.6, 18.3],
      [15.4, 18.3],
      [16.9, 9.4],
      [16.9, -8.1],
      [15.4, -17],
      [-7.6, -17],
      [-15.9, -10],
      [-15.9, 11.4],
    ],
    E1 - 0.3,
    E1,
    soffit,
    { topSlot: 'deck', topTint: deckTint },
  );
  box(-14.8, -8.4, -9.1, 10.4, E1, TOP + 0.5);
  box(-10.65, -0.85, -4.25, 5.55, E1, MAIN);
  const D = (p, r, y, top, tip, n) =>
    lathe(
      out,
      'dome',
      p,
      [
        [r * 0.96, y],
        [r, y + (top - y) * 0.4],
        [r * 0.66, y + (top - y) * 0.8],
        [0.12 * r, top],
        [0.02, tip],
      ],
      n,
      rgb('e4dfd5'),
    );
  D([-5.75, MZ], 4.45, MAIN, 31.3, 35.5, 8);
  for (const x of [11.75, -3.95])
    for (const z of [14.55, -13.25]) {
      box(x - 2.3, x + 2.3, z - 2.3, z + 2.3, E1, E2, 0.8);
      D([x, z], 2.45, E2, 18.3, 20.6, 6);
    }
  for (const [x, z] of [
    [MID, 15.8],
    [MID, -14.5],
    [15.4, MZ],
  ])
    box(x - 1.7, x + 1.7, z - 1.4, z + 1.4, E1, 13.4, 0.3);
  D([-12, -14.4], 2.95, 4.4, 8.9, 11.4, 6);
  lathe(
    out,
    'wall',
    [-12, -14.4],
    [
      [3.2, FOOT],
      [3.2, 4.4],
    ],
    6,
    marble,
  );
  for (const p of [
    [18, 15.2],
    [-11.5, 14.85],
  ])
    lathe(
      out,
      'gold',
      p,
      [
        [0.24, 0],
        [0.14, 39],
      ],
      3,
      orange,
    );
  const N = frame(MID, 17.2, 0),
    S = frame(MID, -15.9, 180);
  for (const F of [N, S, frame(15.8, MZ, 90)]) {
    for (const s of [-7.7, -3.35, 0, 3.35, 7.7]) {
      panel(out, 'wall', F, s - 0.7, s + 0.7, 5.6, 7.6, 0.03, dim);
      panel(out, 'wall', F, s - 0.7, s + 0.7, 0.1, 2.8, 0.03, dim);
    }
    panel(out, 'trim', F, -10.4, 10.4, LINE - 0.1, LINE + 0.1, 0.02, line);
  }
}

export const buildSkyline = far;
export const buildDistrict = (out) => takht(out, 0);
export const buildStreet = (out) => takht(out, 1);
export const buildMaster = (out) => takht(out, 2);
