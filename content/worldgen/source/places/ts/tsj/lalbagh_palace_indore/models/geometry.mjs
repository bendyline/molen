/**
 * Lalbagh Palace: a long white stucco house of two storeys with a three-storey cross block near
 * each end, open column galleries, a carriage porch under a scrolled gable on the west side and a
 * vestibule with a round iron canopy on the north end.
 *
 * Model axes: +Z the north front (bearing 354 degrees), +X the west side, y 0 the paving outside.
 * The plan follows the mapped outline (OSM way 700066822); the west side mirrors about z = -7.
 */
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';

export const surfaces = {
  wall: { slot: 'wall', graph: 'plaster_lime', roughness: 0.89 },
  pale: { slot: 'trim', graph: 'stone_sandstone', roughness: 0.86 },
  stone: { slot: 'foundation', graph: 'stone_ashlar', roughness: 0.9 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.75 },
  iron: { slot: 'trim', graph: 'metal_painted', roughness: 0.66 },
  glass: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'Window glass and shaded openings',
    roughness: 0.5,
  },
};
const white = rgb('e8e2d2'),
  trim = rgb('ece6d8'),
  band = rgb('dcd4c3'),
  shade = rgb('b9b09c'),
  plinth = rgb('a68c6f'),
  coping = rgb('b7a184'),
  flatRoof = rgb('b3aa9a'),
  metal = rgb('8c939a'),
  awning = rgb('6f4238'),
  screen = rgb('5f362d'),
  bar = rgb('4a2c26'),
  glass = rgb('474b4d'),
  farGlass = rgb('5c4a44'),
  farShade = rgb('a39a88'),
  dark = rgb('4b443c'),
  iron = rgb('42302a'),
  lead = rgb('877f76'),
  warm = rgb('b08a62');
/** Foundations reach below the lowest ground at the walls. */
const FOOT = -1.4;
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
/** Plan of the four sides: [from, to, projection, kind, storeys] along each frame. */
const WEST = frame(13.55, -7, 90),
  NORTH = frame(0.65, 51.8, 0),
  SOUTH = frame(0.65, -64.6, 180),
  EAST = frame(-12.55, -7, 270);
const HALF = [
  [4.2, 10, 0.5, 'side', 2],
  [10, 19, 0.1, 'gallery', 2],
  [19, 23.9, 0.35, 'window', 2],
  [23.9, 29.7, 0, 'window', 2],
  [29.7, 36.3, 0, 'oval', 2],
  [36.3, 39.8, 0.2, 'window', 3],
  [39.8, 47.2, 0.6, 'tall', 3],
  [47.2, 50.4, 0.2, 'window', 3],
  [50.4, 54.3, 0, 'oval', 2],
  [54.3, 0, 0.35, 'window', 2],
];
const mirror = (list, first, last) => [
  ...list.map(([a, b, ...r]) => [b ? -b : first, -a, ...r]).reverse(),
  ...list.map(([a, b, ...r]) => [a, b || last, ...r]),
];
const westSide = mirror(HALF, -59.15, 57.95);
westSide.splice(HALF.length, 0, [-4.2, 4.2, 0.5, 'porch', 2]);
const eastSide = [
  [-57.95, -54.3, 0.35, 'window', 2],
  [-54.3, -50.4, 0, 'window', 2],
  [-50.4, -43.4, 0.3, 'pair', 3],
  [-43.4, -36.3, 0.3, 'pair', 3],
  ...[-36.3, -29, -21.8, -14.5, -7.3, 0, 7.3, 14.5, 21.8, 29].map((a, i, l) => [
    a,
    l[i + 1] ?? 36.3,
    0,
    'pair',
    2,
  ]),
  [36.3, 43.4, 0.3, 'pair', 3],
  [43.4, 50.4, 0.3, 'pair', 3],
  [50.4, 54.3, 0, 'window', 2],
  [54.3, 59.15, 0.35, 'window', 2],
];
const northSide = [
  [-13.55, -8.3, 0.35, 'window', 2],
  [-8.3, -4.3, 0, 'oval', 2],
  [-4.3, 4.3, 0.2, 'triple', 2],
  [4.3, 8.3, 0, 'oval', 2],
  [8.3, 13.25, 0.35, 'window', 2],
];
const southSide = [
  [-13.25, -9.4, 0.35, 'window', 2],
  [-9.4, -5.95, 0, 'oval', 2],
  [-5.95, 2.35, 0, 'door', 2],
  [2.35, 5.85, 0, 'window', 2],
  [5.85, 9.35, 0, 'window', 2],
  [9.35, 13.55, 0.35, 'window', 2],
];
const sides = [
  [NORTH, northSide],
  [WEST, westSide],
  [SOUTH, southSide],
  [EAST, eastSide],
];
/** Edges of a wall line: the segments and the short returns between them. */
function edges(F, list) {
  return list.flatMap(([a, b, p, kind, storeys], i) => {
    const e = { F, a, b, p, kind, storeys, A: at(F, a, 0, p), B: at(F, b, 0, p), n: F.n },
      next = list[i + 1];
    if (!next || Math.abs(next[2] - p) < 1e-6) return [e];
    const up = next[2] > p,
      flag = { kind: 'return', of: up ? next : list[i], storeys: Math.min(storeys, next[4]) };
    return [e, { ...flag, A: e.B, B: at(F, b, 0, next[2]), n: up ? neg(F.s) : F.s }];
  });
}
/** The four sides of a level: far levels leave the shallow steps out. */
const plan = (L) => {
  const keep = [0.45, 0.3, 0, 0][L],
    end = (p) => (p < keep ? 0.35 : 0);
  return sides.map(([F, list]) => [
    F,
    list.map(([a, b, p, ...rest], i) => [
      i ? a : a + end(p),
      i < list.length - 1 ? b : b - end(p),
      p < keep ? 0 : p,
      ...rest,
    ]),
  ]);
};
/** Join neighbouring edges that lie in one line. */
function joined(line) {
  const list = [];
  for (const e of line) {
    const last = list[list.length - 1];
    if (last && dot(last.n, e.n) > 0.999 && Math.abs(dot(sub(e.A, last.B), e.n)) < 1e-6)
      list[list.length - 1] = { ...last, B: e.B };
    else list.push(e);
  }
  return Object.assign(list, { closed: line.closed });
}
/** Cut a line of edges in runs that pass a test; a full circle stays closed. */
function runs(line, test) {
  if (line.every(test)) return [Object.assign([...line], { closed: true })];
  const start = line.findIndex((e, i) => !test(e) && test(line[(i + 1) % line.length])) + 1,
    turned = [...line.slice(start), ...line.slice(0, start)],
    found = [];
  let run = null;
  for (const e of turned) {
    if (!test(e)) run = null;
    else if (run) run.push(e);
    else {
      run = [e];
      found.push(run);
    }
  }
  return found;
}
/** Draw a moulding, given as [out, height] steps from below, along a run of edges with mitred corners. */
function mould(out, slot, run, profile, tint) {
  const joint = (i, o) => {
    const e = run[Math.min(i, run.length - 1)],
      before = i > 0 ? run[i - 1] : run.closed ? run[run.length - 1] : e,
      after = i < run.length ? e : run.closed ? run[0] : before,
      P = i < run.length ? e.A : e.B,
      k = o / (1 + dot(before.n, after.n));
    return [P[0] + (before.n[0] + after.n[0]) * k, P[2] + (before.n[2] + after.n[2]) * k];
  };
  run.forEach((e, i) => {
    for (let j = 0; j + 1 < profile.length; j++) {
      const [[o0, y0], [o1, y1]] = [profile[j], profile[j + 1]],
        put = (k, o, y) => {
          const [x, z] = joint(k, o);
          return [x, y, z];
        };
      quad(
        out,
        slot,
        put(i, o0, y0),
        put(i + 1, o0, y0),
        put(i + 1, o1, y1),
        put(i, o1, y1),
        [e.n[0] * (y1 - y0), o0 - o1, e.n[2] * (y1 - y0)],
        tint,
      );
    }
  });
}
const ringOf = (run, o) =>
  run.map((e, i) => {
    const b = run[(i + run.length - 1) % run.length],
      k = o / (1 + dot(b.n, e.n));
    return [e.A[0] + (b.n[0] + e.n[0]) * k, e.A[2] + (b.n[2] + e.n[2]) * k];
  });

/** Storeys: sill and head of the windows, the moulding over them, the blind panel and the cornice. */
const floors = [
  { y0: 0.95, sill: 1.75, head: 3.45, hood: 4.12, panel: [4.5, 5.0], y1: 6.1 },
  { y0: 6.1, sill: 6.95, head: 8.65, hood: 9.3, y1: 10.85 },
  { y0: 10.85, sill: 11.4, head: 12.9, hood: 13.4, y1: 14.5 },
];
function cornice(out, L, run, y, tall = false) {
  if (L === 0)
    mould(
      out,
      'pale',
      run,
      [
        [0, y - 0.32],
        [0.3, y - 0.12],
        [0, y],
      ],
      trim,
    );
  else if (L === 2)
    mould(
      out,
      'pale',
      run,
      [
        [0, y - 0.45],
        [0.12, y - 0.3],
        [0.34, y - 0.16],
        [0.34, y - 0.03],
        [0, y],
      ],
      trim,
    );
  else if (L > 2) {
    const s = tall ? 0.95 : 0.55;
    mould(
      out,
      'pale',
      run,
      [
        [0, y - s],
        [0.05, y - s],
        [0.05, y - 0.42],
        [0.12, y - 0.36],
        [0.12, y - 0.22],
        [0.34, y - 0.16],
        [0.34, y - 0.04],
        [0, y],
      ],
      trim,
    );
  } else
    mould(
      out,
      'pale',
      run,
      [
        [0, y - 0.3],
        [0.3, y - 0.3],
        [0.3, y],
        [0, y],
      ],
      trim,
    );
  if (L < 3) return;
  for (const e of run) {
    const w = Math.hypot(e.B[0] - e.A[0], e.B[2] - e.A[2]);
    if (w < 1) continue;
    const s = e.F ? e.F.s : unit(sub(e.B, e.A)),
      G = { o: e.A, s, n: e.n },
      n = Math.round(w / 0.55);
    for (let i = 0; i < n; i++)
      slab(
        out,
        'pale',
        G,
        [((i + 0.28) * w) / n, ((i + 0.72) * w) / n],
        [y - 0.35, y - 0.2],
        [0.12, 0.23],
        trim,
        'bt',
      );
    if (!tall) continue;
    const m = Math.round(w / 1.08);
    for (let i = 0; i < m; i++) swag(out, G, ((i + 0.5) * w) / m, y - 0.48, w / m / 2 - 0.03, 0.05);
  }
}
/** A hanging garland on a wall. */
function swag(out, F, s, h, half, d) {
  const line = [-1, -0.55, 0, 0.55, 1].map((t) => [s + t * half, h - 0.2 * (1 - t * t)]);
  line.slice(1).forEach((b, i) => {
    const a = line[i],
      ta = 0.04 + 0.06 * (1 - Math.abs(i / 2 - 1)),
      tb = 0.04 + 0.06 * (1 - Math.abs((i + 1) / 2 - 1));
    quad(
      out,
      'pale',
      at(F, a[0], a[1] - ta, d + 0.06),
      at(F, b[0], b[1] - tb, d + 0.06),
      at(F, ...b, d),
      at(F, ...a, d),
      F.n,
      trim,
    );
    quad(
      out,
      'pale',
      at(F, a[0], a[1] - ta, d),
      at(F, b[0], b[1] - tb, d),
      at(F, b[0], b[1] - tb, d + 0.06),
      at(F, a[0], a[1] - ta, d + 0.06),
      DOWN,
      band,
    );
  });
}
/** An oval stucco wreath round a plain medallion. */
function medallion(out, L, F, s, h, d) {
  const n = L > 2 ? 14 : 8,
    p = (i, rx, ry, e) =>
      at(F, s + rx * Math.sin((i * 2 * Math.PI) / n), h + ry * Math.cos((i * 2 * Math.PI) / n), e);
  for (let i = 0; i < n; i++) {
    const m = ((i + 0.5) * 2 * Math.PI) / n,
      o = [F.s[0] * Math.sin(m), Math.cos(m), F.s[2] * Math.sin(m)];
    quad(
      out,
      'pale',
      p(i, 0.3, 0.45, d + 0.07),
      p(i + 1, 0.3, 0.45, d + 0.07),
      p(i + 1, 0.42, 0.62, d + 0.07),
      p(i, 0.42, 0.62, d + 0.07),
      F.n,
      band,
    );
    if (L < 3) continue;
    quad(
      out,
      'pale',
      p(i, 0.42, 0.62, d),
      p(i + 1, 0.42, 0.62, d),
      p(i + 1, 0.42, 0.62, d + 0.07),
      p(i, 0.42, 0.62, d + 0.07),
      o,
      band,
    );
    quad(
      out,
      'pale',
      p(i, 0.3, 0.45, d),
      p(i + 1, 0.3, 0.45, d),
      p(i + 1, 0.3, 0.45, d + 0.07),
      p(i, 0.3, 0.45, d + 0.07),
      neg(o),
      shade,
    );
  }
}
const hole = (f, s, half = 0.68, depth = 0.22) => ({
  s,
  half,
  sill: f.sill,
  spring: f.head,
  depth,
  back: ['glass', glass],
});
/** Everything around one window: awning, frame, bars, sill panel and hood. */
function dress(out, L, F, s, f, d, { half = 0.68, hood = true } = {}) {
  const a = half + 0.1,
    y = f.head,
    p = (t, h, e) => at(F, s + t, h, d + e);
  if (L < 3)
    panel(out, 'glass', F, s - half, s + half, f.sill, f.head, d + 0.035, L ? glass : farGlass);
  if (L > 0) {
    quad(
      out,
      'iron',
      p(-a, y + 0.06, 0.04),
      p(a, y + 0.06, 0.04),
      p(a, y - 0.42, 0.62),
      p(-a, y - 0.42, 0.62),
      [F.n[0], 1, F.n[2]],
      awning,
    );
    if (L > 1)
      quad(
        out,
        'iron',
        p(-a, y + 0.02, 0.04),
        p(a, y + 0.02, 0.04),
        p(a, y - 0.46, 0.62),
        p(-a, y - 0.46, 0.62),
        [-F.n[0], -1, -F.n[2]],
        bar,
      );
    if (L > 1)
      quad(
        out,
        'iron',
        p(-a, y - 0.46, 0.62),
        p(a, y - 0.46, 0.62),
        p(a, y - 0.42, 0.62),
        p(-a, y - 0.42, 0.62),
        F.n,
        awning,
      );
    if (L > 1)
      for (const t of [-a, a])
        quad(
          out,
          'iron',
          p(t, y + 0.06, 0.04),
          p(t, y - 0.42, 0.62),
          p(t, y - 0.46, 0.62),
          p(t, y + 0.02, 0.04),
          [F.s[0] * t, 0, F.s[2] * t],
          awning,
        );
  }
  if (L < 2) return;
  if (L < 3) {
    slab(
      out,
      'pale',
      F,
      [s - half - 0.16, s + half + 0.16],
      [f.sill - 0.14, f.sill],
      [d, d + 0.1],
      trim,
      'blr',
    );
    for (const t of [-1, 1])
      panel(
        out,
        'pale',
        F,
        t < 0 ? s - half - 0.16 : s + half,
        t < 0 ? s - half : s + half + 0.16,
        f.sill,
        f.head + 0.1,
        d + 0.05,
        trim,
      );
    if (hood)
      slab(
        out,
        'pale',
        F,
        [s - half - 0.34, s + half + 0.34],
        [f.hood - 0.06, f.hood + 0.14],
        [d, d + 0.2],
        trim,
        'b',
      );
    return;
  }
  slab(
    out,
    'pale',
    F,
    [s - half - 0.16, s + half + 0.16],
    [f.sill - 0.14, f.sill],
    [d, d + 0.1],
    trim,
    'b',
  );
  for (const t of [-1, 1])
    slab(
      out,
      'pale',
      F,
      t < 0 ? [s - half - 0.16, s - half] : [s + half, s + half + 0.16],
      [f.sill, f.head + 0.1],
      [d, d + 0.05],
      trim,
      'btu',
    );
  if (hood) {
    slab(
      out,
      'pale',
      F,
      [s - half - 0.34, s + half + 0.34],
      [f.hood, f.hood + 0.14],
      [d, d + 0.22],
      trim,
      'b',
    );
    slab(
      out,
      'pale',
      F,
      [s - half - 0.22, s + half + 0.22],
      [f.hood - 0.14, f.hood],
      [d, d + 0.1],
      band,
      'bt',
    );
  }
  for (const t of [-0.34, 0, 0.34])
    panel(out, 'iron', F, s + t - 0.028, s + t + 0.028, f.sill, f.head, d - 0.17, bar);
  for (const h of [0.33, 0.62])
    panel(
      out,
      'iron',
      F,
      s - half,
      s + half,
      f.sill + h * (f.head - f.sill) - 0.025,
      f.sill + h * (f.head - f.sill) + 0.025,
      d - 0.185,
      bar,
    );
  if (f.panel) {
    const [h0, h1] = f.panel;
    for (const [x0, x1, y0, y1] of [
      [-0.75, 0.75, h0, h0 + 0.05],
      [-0.75, 0.75, h1 - 0.05, h1],
      [-0.75, -0.7, h0 + 0.05, h1 - 0.05],
      [0.7, 0.75, h0 + 0.05, h1 - 0.05],
    ])
      slab(out, 'pale', F, [s + x0, s + x1], [y0, y1], [d, d + 0.035], trim, 'b');
  } else swag(out, F, s, f.hood - 0.18, half, d);
}
/** A flat pier strip with foot, necking and sunk face. */
function pilaster(out, L, F, s, f, d, half = 0.27) {
  const top = f.y1 - (f.panel ? 0.55 : 0.95);
  slab(out, 'pale', F, [s - half, s + half], [f.y0, top], [d, d + 0.08], trim, 'btu');
  if (L < 3) return;
  slab(
    out,
    'pale',
    F,
    [s - half - 0.05, s + half + 0.05],
    [f.y0, f.y0 + 0.3],
    [d + 0.03, d + 0.14],
    trim,
    'bu',
  );
  slab(
    out,
    'pale',
    F,
    [s - half - 0.05, s + half + 0.05],
    [top - 0.95, top - 0.85],
    [d + 0.03, d + 0.14],
    trim,
    'b',
  );
  slab(
    out,
    'pale',
    F,
    [s - half + 0.09, s + half - 0.09],
    [f.y0 + 0.5, top - 1.1],
    [d + 0.08, d + 0.115],
    white,
    'b',
  );
}
function column(out, L, [x, , z], y0, y1, r, tint = trim) {
  if (L < 2)
    return lathe(
      out,
      'pale',
      [x, z],
      [
        [r, y0],
        [r, y1],
      ],
      L ? 5 : 4,
      tint,
    );
  const n = L > 2 ? 10 : 6,
    k = r * 1.35;
  if (L < 3)
    return lathe(
      out,
      'pale',
      [x, z],
      [
        [k, y0],
        [r, y0 + r * 1.3],
        [r * 0.86, y1 - r * 1.5],
        [k, y1],
      ],
      n,
      tint,
    );
  const line = [
    [k, y0],
    [k, y0 + r],
    [r, y0 + r * 1.3],
    [r * 0.86, y1 - r * 1.5],
    [k * 0.95, y1 - r * 0.9],
    [k * 0.95, y1],
  ];
  lathe(out, 'pale', [x, z], line, n, tint);
}
/** Stone railing between two points of a frame line. */
function railing(out, L, F, s0, s1, y, d, high = 0.95) {
  if (!L) return;
  const e = 0.11,
    w = s1 - s0;
  slab(
    out,
    'pale',
    F,
    [s0, s1],
    [y + high - 0.14, y + high],
    [d - 0.16, d + 0.16],
    trim,
    L > 2 ? '' : 'lr',
  );
  if (L > 1) slab(out, 'pale', F, [s0, s1], [y, y + 0.14], [d - 0.14, d + 0.14], trim, 'ulr');
  if (L < 2) {
    for (const n of [1, -1])
      quad(
        out,
        'pale',
        at(F, s0, y, d + 0.05 * n),
        at(F, s1, y, d + 0.05 * n),
        at(F, s1, y + high - 0.14, d + 0.05 * n),
        at(F, s0, y + high - 0.14, d + 0.05 * n),
        n > 0 ? F.n : neg(F.n),
        shade,
      );
    return;
  }
  const n = Math.max(1, Math.round(w / (L > 2 ? 0.36 : 0.44)));
  for (let i = 0; i < n; i++) {
    const s = s0 + ((i + 0.5) * w) / n,
      [x, , z] = at(F, s, 0, d);
    if (L > 2)
      lathe(
        out,
        'pale',
        [x, z],
        [
          [0.05, y + 0.14],
          [e, y + 0.32],
          [0.05, y + high - 0.14],
        ],
        5,
        trim,
      );
    else
      for (const m of [1, -1])
        quad(
          out,
          'pale',
          at(F, s - 0.11, y + 0.14, d),
          at(F, s + 0.11, y + 0.14, d),
          at(F, s + 0.11, y + high - 0.14, d),
          at(F, s - 0.11, y + high - 0.14, d),
          m > 0 ? F.n : neg(F.n),
          trim,
        );
  }
}
/** An open bay: back wall, sides, floor and ceiling behind the wall line. */
function recess(out, F, s0, s1, h0, h1, d, depth, back, ends = [s0, s1]) {
  const e = d - depth;
  wall(out, 'wall', F, s0, s1, h0, h1, e, shade, back);
  for (const s of ends)
    quad(
      out,
      'wall',
      at(F, s, h0, d),
      at(F, s, h0, e),
      at(F, s, h1, e),
      at(F, s, h1, d),
      s === s0 ? F.s : neg(F.s),
      shade,
    );
  quad(
    out,
    'wall',
    at(F, s0, h0, d),
    at(F, s1, h0, d),
    at(F, s1, h0, e),
    at(F, s0, h0, e),
    UP,
    shade,
  );
  quad(
    out,
    'wall',
    at(F, s0, h1, d),
    at(F, s1, h1, d),
    at(F, s1, h1, e),
    at(F, s0, h1, e),
    DOWN,
    shade,
  );
}
const doorway = (s, half, sill, top, extra = {}) => ({
  s,
  half,
  sill,
  spring: top,
  depth: 0.12,
  back: ['glass', dark],
  ...extra,
});

/** Ground arcade and open upper gallery beside the middle (three bays). */
function gallery(out, L, { F, a, b, p }) {
  const w = b - a,
    step = (w - 0.7) / 3,
    line = [0, 1, 2, 3].map((i) => a + 0.35 + i * step),
    mids = [0, 1, 2].map((i) => a + 0.35 + (i + 0.5) * step),
    e = p - 0.95;
  if (L < 2) {
    if (L) panel(out, 'wall', F, a, b, FOOT, 6.1, p, white);
    if (L) panel(out, 'wall', F, a, b, 10, 10.85, p, white);
    panel(out, 'wall', F, a + 0.1, b - 0.1, 6.9, 10, L ? p - 1.6 : p + 0.035, L ? shade : farShade);
    if (L)
      for (const s of [a, b])
        quad(
          out,
          'wall',
          at(F, s, 6.1, p),
          at(F, s, 6.1, p - 1.6),
          at(F, s, 10, p - 1.6),
          at(F, s, 10, p),
          s === a ? F.s : neg(F.s),
          shade,
        );
    if (L)
      for (const [h, n] of [
        [6.1, UP],
        [10, DOWN],
      ])
        quad(
          out,
          'wall',
          at(F, a, h, p),
          at(F, b, h, p),
          at(F, b, h, p - 1.6),
          at(F, a, h, p - 1.6),
          n,
          shade,
        );
    for (const s of mids) panel(out, 'glass', F, s - 0.85, s + 0.85, 0.9, 4.2, p + 0.04, screen);
    if (L) for (const s of line) column(out, L, at(F, s, 0, p - 0.2), 6.1, 10, 0.2);
    else for (const s of line) panel(out, 'pale', F, s - 0.2, s + 0.2, 6.1, 10, p + 0.07, trim);
    if (L) railing(out, L, F, a, b, 6.1, p - 0.2, 0.9);
    return;
  }
  wall(
    out,
    'wall',
    F,
    a,
    b,
    FOOT,
    4.95,
    e,
    white,
    mids.map((s, i) => ({
      s,
      half: 0.86,
      sill: i === 1 ? 0.35 : 1.0,
      spring: 3.35,
      rise: 0.86,
      n: L > 2 ? 12 : 8,
      depth: 0.25,
      back: ['iron', screen],
    })),
  );
  for (const s of [a, b])
    quad(
      out,
      'wall',
      at(F, s, FOOT, p),
      at(F, s, FOOT, e),
      at(F, s, 4.95, e),
      at(F, s, 4.95, p),
      s === a ? F.s : neg(F.s),
      white,
    );
  quad(
    out,
    'wall',
    at(F, a, 4.95, p),
    at(F, b, 4.95, p),
    at(F, b, 4.95, e),
    at(F, a, 4.95, e),
    DOWN,
    shade,
  );
  panel(out, 'wall', F, a, b, 4.95, 6.1, p, white);
  slab(out, 'stone', F, [a, b], [FOOT, 0.3], [e, p - 0.02], plinth, 'blru');
  slab(
    out,
    'stone',
    F,
    [mids[1] - 1.1, mids[1] + 1.1],
    [FOOT, 0.15],
    [p - 0.02, p + 0.4],
    coping,
    'bu',
  );
  mids.forEach((s) => {
    archBand(
      out,
      'pale',
      F,
      { s, half: 0.86, sill: 3.35, spring: 3.35, rise: 0.86, n: 8 },
      0.16,
      e,
      e + 0.06,
      trim,
    );
    slab(out, 'pale', F, [s - 0.12, s + 0.12], [4.23, 4.75], [e, e + 0.12], trim, 'b');
    if (L < 3) return;
    for (let i = -3; i < 4; i++)
      slab(
        out,
        'iron',
        F,
        [s + i * 0.22 - 0.02, s + i * 0.22 + 0.02],
        [1.0, 3.3],
        [e - 0.25, e - 0.19],
        bar,
        'btu',
      );
    slab(out, 'iron', F, [s - 0.86, s + 0.86], [2.55, 2.63], [e - 0.25, e - 0.17], bar, 'blr');
    slab(out, 'iron', F, [s - 0.86, s + 0.86], [3.27, 3.35], [e - 0.25, e - 0.17], bar, 'blr');
  });
  for (const s of line) {
    slab(out, 'stone', F, [s - 0.34, s + 0.34], [0.3, 0.62], [p - 0.7, p - 0.04], coping, 'u');
    column(out, L, at(F, s, 0, p - 0.37), 0.62, 4.95, 0.25);
    slab(out, 'pale', F, [s - 0.25, s + 0.25], [6.1, 7.05], [p - 0.52, p - 0.04], trim, 'u');
    column(out, L, at(F, s, 0, p - 0.28), 7.05, 10, 0.19);
  }
  recess(out, F, a, b, 6.1, 10, p, 2.5, [
    doorway(mids[0], 0.55, 6.1, 8.5),
    doorway(mids[1], 0.5, 7.1, 8.5),
    doorway(mids[2], 0.5, 7.1, 8.5),
  ]);
  panel(out, 'wall', F, a, b, 10, 10.85, p, white);
  mids.forEach((s) =>
    railing(out, L, F, s - step / 2 + 0.25, s + step / 2 - 0.25, 6.1, p - 0.28, 0.9),
  );
}
/** Three-storey bay: porch below, two floors of brown screens between columns above. */
function tallBay(out, L, { F, a, b, p }) {
  const c0 = a + 0.85,
    c1 = b - 0.85,
    step = (c1 - c0) / 3,
    cols = [c0 + step, c0 + 2 * step];
  if (L < 2) {
    if (L)
      for (const [s0, s1] of [
        [a, c0],
        [c1, b],
      ])
        panel(out, 'wall', F, s0, s1, 0.95, 14.5, p, white);
    for (const [h0, h1, tint] of [
      [0.95, 5, dark],
      [6.1, 10, screen],
      [10.85, 13.65, screen],
    ]) {
      panel(out, 'glass', F, c0, c1, h0, h1, L ? p : p + 0.035, tint);
      for (const s of cols) panel(out, 'pale', F, s - 0.17, s + 0.17, h0, h1, p + 0.07, trim);
    }
    if (L)
      for (const [h0, h1] of [
        [5, 6.1],
        [10, 10.85],
        [13.65, 14.5],
      ])
        panel(out, 'wall', F, c0, c1, h0, h1, p, white);
    return;
  }
  for (const [s0, s1] of [
    [a, c0],
    [c1, b],
  ])
    panel(out, 'wall', F, s0, s1, 0.95, 14.5, p, white);
  for (const f of floors) for (const s of [a + 0.42, b - 0.42]) pilaster(out, L, F, s, f, p, 0.32);
  recess(
    out,
    F,
    c0,
    c1,
    0.95,
    4.95,
    p,
    2.6,
    [0.5, 1.5, 2.5].map((k) => doorway(c0 + k * step, 0.55, 0.95, 3.4)),
  );
  panel(out, 'wall', F, c0, c1, 4.95, 6.1, p, white);
  for (const s of [c0 + 0.24, ...cols, c1 - 0.24])
    column(out, L, at(F, s, 0, p - 0.32), 0.95, 4.95, 0.22);
  for (const [y, top, next] of [
    [6.1, 10, 10.85],
    [10.85, 13.65, 14.5],
  ]) {
    const e = p - 0.45;
    panel(out, 'iron', F, c0, c1, y, top, e, screen);
    for (const s of [c0, c1])
      quad(
        out,
        'wall',
        at(F, s, y, p),
        at(F, s, y, e),
        at(F, s, top, e),
        at(F, s, top, p),
        s === c0 ? F.s : neg(F.s),
        shade,
      );
    quad(
      out,
      'wall',
      at(F, c0, y, p),
      at(F, c1, y, p),
      at(F, c1, y, e),
      at(F, c0, y, e),
      UP,
      shade,
    );
    quad(
      out,
      'wall',
      at(F, c0, top, p),
      at(F, c1, top, p),
      at(F, c1, top, e),
      at(F, c0, top, e),
      DOWN,
      shade,
    );
    panel(out, 'wall', F, c0, c1, top, next, p, white);
    for (const s of [c0 + 0.19, ...cols, c1 - 0.19])
      column(out, L, at(F, s, 0, p - 0.2), y, top, 0.17);
    for (let i = 0; i < 3; i++) {
      const s0 = c0 + i * step + (i ? 0.2 : 0.38),
        s1 = c0 + (i + 1) * step - (i < 2 ? 0.2 : 0.38);
      railing(out, L, F, s0, s1, y, p - 0.17, 0.8);
      if (L < 3) continue;
      for (const k of [1, 2, 3])
        slab(
          out,
          'iron',
          F,
          [s0 + ((s1 - s0) * k) / 4 - 0.025, s0 + ((s1 - s0) * k) / 4 + 0.025],
          [y + 0.8, top],
          [e, e + 0.06],
          bar,
          'btu',
        );
      for (const h of [0.42, 0.75])
        slab(
          out,
          'iron',
          F,
          [s0, s1],
          [y + h * (top - y) - 0.03, y + h * (top - y) + 0.03],
          [e, e + 0.05],
          bar,
          'b',
        );
    }
  }
}
/** Side part of the middle block: a window below, an open colonnade above. */
function middle(out, L, { F, a, b, p, kind }) {
  const f = floors[0],
    m = (a + b) / 2,
    out2 = kind === 'porch';
  if (L > 1) {
    wall(
      out,
      'wall',
      F,
      a,
      b,
      0.95,
      6.1,
      p,
      white,
      out2 ? [doorway(0, 0.95, 0.95, 4.1, { depth: 0.3 })] : [hole(f, m)],
    );
    recess(
      out,
      F,
      a,
      b,
      6.9,
      10,
      p,
      2.4,
      out2
        ? [doorway(-2.4, 0.5, 6.9, 8.6), doorway(0, 0.7, 6.9, 9), doorway(2.4, 0.5, 6.9, 8.6)]
        : [doorway(m, 0.6, 6.9, 8.6)],
      out2 ? [] : [a < 0 ? a : b],
    );
    panel(out, 'wall', F, a, b, 6.1, 6.9, p, white);
  } else {
    if (L) panel(out, 'wall', F, a, b, 0.95, 6.9, p, white);
    panel(out, 'wall', F, a, b, 6.9, 10, L ? p - 1.6 : p + 0.035, L ? shade : farShade);
    if (L)
      for (const [h, n] of [
        [6.9, UP],
        [10, DOWN],
      ])
        quad(
          out,
          'wall',
          at(F, a, h, p),
          at(F, b, h, p),
          at(F, b, h, p - 1.6),
          at(F, a, h, p - 1.6),
          n,
          shade,
        );
  }
  if (L) panel(out, 'wall', F, a, b, 10, 10.85, p, white);
  if (!out2) {
    dress(out, L, F, m, f, p, { hood: false });
    if (L > 1) for (const s of [m - 1.35, m + 1.35]) pilaster(out, L, F, s, f, p, 0.24);
    if (L > 1) {
      const y = 6.1,
        d = p + 0.3;
      tri(
        out,
        'pale',
        at(F, m - 1.8, y, d),
        at(F, m + 1.8, y, d),
        at(F, m, y + 0.75, d),
        F.n,
        trim,
      );
      for (const t of [-1, 1])
        quad(
          out,
          'pale',
          at(F, m + t * 1.8, y, p),
          at(F, m + t * 1.8, y, d),
          at(F, m, y + 0.75, d),
          at(F, m, y + 0.75, p),
          [F.s[0] * t, 1.8, F.s[2] * t],
          trim,
        );
    }
  }
  if (!L) {
    for (const s of out2 ? [-3.6, 3.6] : [a + 0.3, m, b - 0.3])
      panel(out, 'pale', F, s - 0.25, s + 0.25, 6.9, 10, p + 0.07, trim);
    return;
  }
  if (out2) {
    for (const s of [-3.45, -2.95, 2.95, 3.45])
      column(out, L, at(F, s, 0, p - 0.25), 6.9, 10, 0.19);
    return;
  }
  const near = a < 0 ? b : a,
    far = a < 0 ? a : b,
    t = a < 0 ? -1 : 1;
  for (const [s, w] of [
    [near + t * 0.36, 0.34],
    [far - t * 0.28, 0.27],
  ])
    slab(out, 'pale', F, [s - w, s + w], [6.9, 10], [p - 0.55, p + 0.02], trim, 'tu');
  for (const s of [near + t * 2.2, near + t * 3.8])
    column(out, L, at(F, s, 0, p - 0.25), 6.9, 10, 0.19);
}
function segment(out, L, e) {
  const { F, a, b, p, kind, storeys } = e,
    m = (a + b) / 2;
  if (kind === 'return') {
    if (!L) return;
    quad(
      out,
      'wall',
      e.A.with(1, FOOT),
      e.B.with(1, FOOT),
      e.B.with(1, e.storeys > 2 ? 14.5 : 10.85),
      e.A.with(1, e.storeys > 2 ? 14.5 : 10.85),
      e.n,
      white,
    );
    return;
  }
  if (kind === 'gallery') return gallery(out, L, e);
  if (kind === 'tall') return tallBay(out, L, e);
  if (kind === 'side' || kind === 'porch') return middle(out, L, e);
  for (const f of floors.slice(0, storeys)) {
    const up = f !== floors[0],
      places = kind === 'pair' ? [a + (b - a) * 0.25, a + (b - a) * 0.75] : [m];
    if (kind === 'triple' || kind === 'door') {
      triple(out, L, e, f, up);
      continue;
    }
    if (L > 2)
      wall(
        out,
        'wall',
        F,
        a,
        b,
        f.y0,
        f.y1,
        p,
        white,
        places.map((s) => hole(f, s)),
      );
    else if (L) panel(out, 'wall', F, a, b, f.y0, f.y1, p, white);
    for (const s of places) dress(out, L, F, s, f, p);
    if (L < 2) continue;
    if (kind === 'oval')
      for (const t of [-1, 1])
        medallion(
          out,
          L,
          F,
          m + t * Math.min(1.75, (b - a) / 2 - 0.5),
          (f.sill + f.head) / 2 + 0.3,
          p,
        );
    if (kind === 'window' && p) for (const s of [a + 0.42, b - 0.42]) pilaster(out, L, F, s, f, p);
  }
}
/** Middle of the two ends: three large windows over the vestibule, or the south door under its porch. */
function triple(out, L, { F, a, b, p, kind }, f, up) {
  const m = (a + b) / 2;
  if (!up || kind === 'door') {
    if (kind === 'door' && L > 1)
      wall(
        out,
        'wall',
        F,
        a,
        b,
        f.y0,
        f.y1,
        p,
        white,
        up ? [doorway(m, 0.6, 6.95, 9)] : [doorway(m, 0.85, 0.95, 4)],
      );
    else if (L) panel(out, 'wall', F, a, b, f.y0, f.y1, p, white);
    return;
  }
  const at3 = [-2.25, 0, 2.25].map((s) => m + s);
  if (L > 1)
    wall(
      out,
      'wall',
      F,
      a,
      b,
      f.y0,
      f.y1,
      p,
      white,
      at3.map((s) => ({
        s,
        half: 0.88,
        sill: 7.4,
        spring: 10,
        depth: 0.3,
        back: ['glass', glass],
      })),
    );
  else {
    if (L) panel(out, 'wall', F, a, b, f.y0, f.y1, p, white);
    for (const s of at3) panel(out, 'glass', F, s - 0.88, s + 0.88, 7.4, 10, p + 0.04, glass);
  }
  if (L < 2) return;
  for (const s of [m - 1.12, m + 1.12]) column(out, L, at(F, s, 0, p + 0.02), 7.4, 10, 0.17);
  for (const s of [a + 0.42, b - 0.42]) pilaster(out, L, F, s, f, p, 0.34);
  if (L > 2)
    for (const s of at3) {
      slab(out, 'iron', F, [s - 0.88, s + 0.88], [8.72, 8.8], [p - 0.3, p - 0.22], bar, 'blr');
      for (const t of [-0.44, 0, 0.44])
        slab(
          out,
          'iron',
          F,
          [s + t - 0.02, s + t + 0.02],
          [7.4, 10],
          [p - 0.3, p - 0.25],
          bar,
          'btu',
        );
    }
}
/** The third storey of a cross block between z0 and z1: end walls, roof, metal hip and stair screens. */
function crossBlock(out, L, sides, z0, z1, attic) {
  const north = frame(0.65, z1, 0),
    south = frame(0.65, z0, 180),
    xw = 13.1,
    xe = -13.5,
    y0 = 10.85,
    y1 = 14.5,
    f = floors[2];
  const [westSide, eastSide] = [sides[1][1], sides[3][1]];
  const west = edges(
      WEST,
      westSide.filter(([a, b, , , n]) => n > 2 && -7 - (a + b) / 2 > z0 && -7 - (a + b) / 2 < z1),
    ),
    east = edges(
      EAST,
      eastSide.filter(([a, b, , , n]) => n > 2 && -7 + (a + b) / 2 > z0 && -7 + (a + b) / 2 < z1),
    );
  const parts = attic
    ? [
        [xe, -3.9, 0, 'end', 3],
        [-3.9, 3.9, attic, 'attic', 3],
        [3.9, xw, 0, 'end', 3],
      ]
    : [[xe, xw, 0, 'end', 3]];
  const face = edges(north, parts),
    back = edges(south, [[-xw, -xe, 0, 'end', 3]]),
    ring = joined(Object.assign([...face, ...west, ...back, ...east], { closed: true }));
  if (!L)
    for (const e of ring)
      quad(
        out,
        'wall',
        e.A.with(1, 10.85),
        e.B.with(1, 10.85),
        e.B.with(1, 15.35),
        e.A.with(1, 15.35),
        e.n,
        white,
      );
  for (const e of L ? [...face, ...back] : []) {
    if (e.kind === 'return') {
      const G = { o: e.A, s: unit(sub(e.B, e.A)), n: e.n },
        w = attic;
      if (L > 2) wall(out, 'wall', G, 0, w, y0, y1, 0, white, [hole(f, w * 0.55)]);
      else panel(out, 'wall', G, 0, w, y0, y1, 0, white);
      dress(out, L, G, w * 0.55, f, 0);
      continue;
    }
    const span = e.b - e.a,
      places =
        e.kind === 'attic'
          ? [-2.4, 0, 2.4]
          : span > 20
            ? [-9, -4.5, 0, 4.5, 9]
            : [(e.a + e.b) / 2 - 2.2, (e.a + e.b) / 2 + 2.2];
    if (L > 2)
      wall(
        out,
        'wall',
        e.F,
        e.a,
        e.b,
        y0,
        y1,
        e.p,
        white,
        places.map((s) => hole(f, s, 0.62)),
      );
    else panel(out, 'wall', e.F, e.a, e.b, y0, y1, e.p, white);
    for (const s of places) dress(out, L, e.F, s, f, e.p, { half: 0.62 });
    if (L > 1 && e.kind === 'attic')
      for (const s of [-3.6, -1.2, 1.2, 3.6]) pilaster(out, L, e.F, s, f, e.p, 0.22);
  }
  cornice(out, L, ring, y1, true);
  if (L) parapet(out, L, ring, y1, 0.85);
  flat(out, 'wall', ringOf(ring, L ? -0.4 : 0), L ? y1 + 0.1 : 15.35, flatRoof);
  const [e0, e1, h] = [L ? y1 + 0.1 : 15.35, 17.1, (z1 - z0) / 2 - 1.4],
    zc = (z0 + z1) / 2,
    P = (x, y, z) => [x, y, zc + z],
    [x0, x1] = [-11, 11.6],
    t = h * 0.55;
  for (const s of [-1, 1])
    quad(
      out,
      'roof',
      P(x0, e0, s * h),
      P(x1, e0, s * h),
      P(x1 - t, e1, s * (h - t)),
      P(x0 + t, e1, s * (h - t)),
      [0, 1, s * 0.6],
      metal,
    );
  quad(
    out,
    'roof',
    P(x0, e0, -h),
    P(x0, e0, h),
    P(x0 + t, e1, h - t),
    P(x0 + t, e1, t - h),
    [-1, 1, 0],
    metal,
  );
  quad(
    out,
    'roof',
    P(x1, e0, -h),
    P(x1, e0, h),
    P(x1 - t, e1, h - t),
    P(x1 - t, e1, t - h),
    [1, 1, 0],
    metal,
  );
  quad(
    out,
    'roof',
    P(x0 + t, e1, t - h),
    P(x1 - t, e1, t - h),
    P(x1 - t, e1, h - t),
    P(x0 + t, e1, h - t),
    UP,
    metal,
  );
  if (!L) return;
  for (const [F, s, d] of [
    [WEST, -7 - z1, -0.5],
    [WEST, -7 - z0, -0.5],
    [EAST, z1 + 7, -0.5],
    [EAST, z0 + 7, -0.5],
  ]) {
    const outer = Math.sign(s) * Math.sign(Math.abs(s) - 43.4) > 0;
    slab(
      out,
      'wall',
      F,
      outer ? [s, s + 2.6] : [s - 2.6, s],
      [10.95, 13.9],
      [d - 0.35, d],
      white,
      outer ? 'lu' : 'ru',
    );
  }
}
function parapet(out, L, run, y, high) {
  const t = y + high;
  if (L > 2)
    mould(
      out,
      'wall',
      run,
      [
        [-0.05, y - 0.02],
        [-0.05, t - 0.2],
        [0.06, t - 0.13],
        [0.06, t],
        [-0.4, t],
        [-0.4, y + 0.1],
      ],
      white,
    );
  else
    mould(
      out,
      'wall',
      run,
      [
        [-0.02, y - 0.02],
        [-0.02, t],
        [-0.4, t],
        [-0.4, y + 0.1],
      ],
      white,
    );
  if (L < 3) return;
  for (const e of run) {
    const w = Math.hypot(e.B[0] - e.A[0], e.B[2] - e.A[2]);
    if (w < 2.5) continue;
    const G = { o: e.A, s: e.F ? e.F.s : unit(sub(e.B, e.A)), n: e.n },
      m = w / 2,
      h = y + 0.42;
    for (const [s, r] of [[m, 1]])
      for (const [u, v] of [
        [-1, 0],
        [0, 1],
        [1, 0],
        [0, -1],
      ].map((q, i, l) => [q, l[(i + 1) % 4]])) {
        const P = (q, k, d) => at(G, s + q[0] * 0.42 * k * r, h + q[1] * 0.22 * k, d);
        quad(out, 'pale', P(u, 1, 0), P(v, 1, 0), P(v, 0.72, 0), P(u, 0.72, 0), e.n, trim);
        quad(
          out,
          'pale',
          P(u, 1, -0.05),
          P(v, 1, -0.05),
          P(v, 1, 0),
          P(u, 1, 0),
          [G.s[0] * (u[0] + v[0]), u[1] + v[1], G.s[2] * (u[0] + v[0])],
          trim,
        );
        quad(
          out,
          'pale',
          P(u, 0.72, -0.05),
          P(v, 0.72, -0.05),
          P(v, 0.72, 0),
          P(u, 0.72, 0),
          [-G.s[0] * (u[0] + v[0]), -u[1] - v[1], -G.s[2] * (u[0] + v[0])],
          band,
        );
      }
  }
}
/** Attic over the middle of the west side with the scrolled gable, fan window and mast. */
function gable(out, L) {
  const F = WEST,
    p = 0.35,
    y = 10.83;
  slab(out, 'wall', F, [-9.9, 9.9], [y, 13.4], [p - 0.55, p], white, 'bu');
  if (L > 0) {
    quad(
      out,
      'wall',
      at(F, -9.9, y, p - 0.55),
      at(F, 9.9, y, p - 0.55),
      at(F, 9.9, 13.4, p - 0.55),
      at(F, -9.9, 13.4, p - 0.55),
      neg(F.n),
      white,
    );
    slab(out, 'pale', F, [-10, 10], [13.4, 13.55], [p - 0.62, p + 0.07], trim, '');
  } else
    quad(
      out,
      'wall',
      at(F, -9.9, y, p - 0.55),
      at(F, 9.9, y, p - 0.55),
      at(F, 9.9, 13.4, p - 0.55),
      at(F, -9.9, 13.4, p - 0.55),
      neg(F.n),
      white,
    );
  const g = p + 0.12,
    n = [4, 6, 9, 14][L];
  const half = [
    [3.6, 13.55],
    [3.6, 14.1],
    ...(L > 1
      ? [
          [3.1, 14.12],
          [2.75, 14.35],
          [2.35, 14.8],
          [2.0, 14.98],
          [1.75, 14.9],
          [1.55, 15.15],
          [1.25, 15.62],
          [0.95, 15.8],
          [0.95, 16.1],
          [0.75, 16.42],
          [0.4, 16.62],
        ]
      : [
          [1.2, 15.5],
          [0.8, 16.5],
        ]),
  ];
  const line = [...half.map(([s, h]) => [-s, h]), ...[...half].reverse()];
  for (let i = 0; i + 1 < line.length; i++) {
    const [a, b] = [line[i], line[i + 1]];
    if (Math.abs(a[0] - b[0]) > 1e-6)
      for (const m of [1, -1]) {
        const d = m > 0 ? g : p - 0.5;
        quad(
          out,
          'wall',
          at(F, a[0], 13.55, d),
          at(F, b[0], 13.55, d),
          at(F, ...b, d),
          at(F, ...a, d),
          m > 0 ? F.n : neg(F.n),
          white,
        );
      }
    const k = [a[1] - b[1], b[0] - a[0]];
    quad(
      out,
      'pale',
      at(F, ...a, p - 0.5),
      at(F, ...b, p - 0.5),
      at(F, ...b, g),
      at(F, ...a, g),
      [F.s[0] * k[0], k[1], F.s[2] * k[0]],
      trim,
    );
  }
  quad(
    out,
    'pale',
    at(F, -3.6, 13.55, p + 0.07),
    at(F, 3.6, 13.55, p + 0.07),
    at(F, 3.6, 13.55, g),
    at(F, -3.6, 13.55, g),
    DOWN,
    band,
  );
  const fan = arch(1.35, 11.05, 1.35, n).map(([s, h]) => at(F, s, h, p + 0.04));
  for (let i = 1; i + 1 < fan.length; i++)
    tri(out, 'glass', fan[0], fan[i], fan[i + 1], F.n, glass);
  if (L < 2) return;
  archBand(
    out,
    'pale',
    F,
    { s: 0, half: 1.35, sill: 11.05, spring: 11.05, rise: 1.35, n },
    0.28,
    p,
    p + 0.1,
    trim,
  );
  slab(out, 'pale', F, [-3.75, 3.75], [13.62, 13.76], [g, g + 0.16], trim, 'b');
  for (const s of [-3.35, 3.35])
    lathe(
      out,
      'pale',
      [at(F, s, 0, p - 0.2)[0], at(F, s, 0, 0)[2]],
      [
        [0.14, 14.05],
        [0.14, 14.2],
        [0.3, 14.4],
        [0.32, 14.55],
        [0.2, 14.8],
        [0.02, 14.86],
      ],
      L > 2 ? 10 : 6,
      trim,
    );
  if (L > 2)
    for (let i = 1; i < 8; i++) {
      const a = (i * Math.PI) / 8,
        [c, s] = [Math.cos(a), Math.sin(a)],
        q = (r, w) => at(F, r * c - w * s, 11.05 + r * s + w * c, p + 0.075);
      quad(out, 'iron', q(0.25, -0.03), q(1.33, -0.03), q(1.33, 0.03), q(0.25, 0.03), F.n, bar);
    }
  lathe(
    out,
    'iron',
    [12.4, -7],
    [
      [0.09, 10.9],
      [0.09, 18],
      [0.05, 23],
    ],
    5,
    iron,
    { cap: true },
  );
}
/** Hall roof behind the attic. */
function hallRoof(out) {
  const [x0, x1, h, y0, y1] = [-6, 12.6, 7.4, 10.95, 13.3];
  for (const s of [-1, 1])
    quad(
      out,
      'roof',
      [x0, y0, -7 + s * h],
      [x1, y0, -7 + s * h],
      [x1 - 3, y1, -7],
      [x0 + 5, y1, -7],
      [0, 1, s * 0.4],
      metal,
    );
  tri(out, 'roof', [x0, y0, -7 - h], [x0, y0, -7 + h], [x0 + 5, y1, -7], [-1, 1, 0], metal);
  tri(out, 'roof', [x1, y0, -7 - h], [x1, y0, -7 + h], [x1 - 3, y1, -7], [1, 1, 0], metal);
}
/** A carriage porch: corner piers with columns, a plinth in front, cornice and railing. */
function carriagePorch(out, L, F, half, depth, cols, solid) {
  const y = 0.9,
    top = 5.15,
    pier = 0.36,
    s1 = half - pier - 0.04,
    d1 = depth - pier - 0.04;
  if (!L) {
    for (const s of [-1.84, 1.84, ...(solid ? [-3.7, 3.7] : [])])
      slab(out, 'pale', F, [s - 0.5, s + 0.5], [FOOT, top], [depth - 0.8, depth - 0.1], trim, 'tu');
    slab(out, 'wall', F, [-half - 0.1, half + 0.1], [top, 7.1], [0, depth + 0.1], white, 'b');
    return;
  }
  slab(out, 'stone', F, [-half, half], [FOOT, y], [depth - 0.86, depth], plinth, 'u');
  for (const t of [-1, 1]) {
    slab(
      out,
      'stone',
      F,
      t < 0 ? [-half, -half + 0.86] : [half - 0.86, half],
      [FOOT, y],
      [depth - 1.75, depth - 0.86],
      plinth,
      'uf',
    );
    slab(
      out,
      'stone',
      F,
      t < 0 ? [-half, -half + 0.86] : [half - 0.86, half],
      [FOOT, y],
      [0, 1.45],
      plinth,
      'ub',
    );
    slab(
      out,
      'pale',
      F,
      [t * s1 - pier, t * s1 + pier],
      [y, top],
      [d1 - pier, d1 + pier],
      trim,
      'tu',
    );
    if (!L) continue;
    column(out, L, at(F, t * s1, 0, d1 - 0.8), y, top, 0.24);
    for (const d of solid ? [0.35, 1.05] : [1.0]) column(out, L, at(F, t * s1, 0, d), y, top, 0.24);
  }
  if (L) for (const s of cols) column(out, L, at(F, s, 0, d1), y, top, 0.24);
  slab(out, 'wall', F, [-half + 0.05, half - 0.05], [top, 6.1], [0, depth - 0.05], white, 'bt');
  if (L > 1) {
    const run = [
      { A: at(F, -half + 0.05, 0, 0), B: at(F, -half + 0.05, 0, depth - 0.05), n: neg(F.s) },
      { A: at(F, -half + 0.05, 0, depth - 0.05), B: at(F, half - 0.05, 0, depth - 0.05), n: F.n },
      { A: at(F, half - 0.05, 0, depth - 0.05), B: at(F, half - 0.05, 0, 0), n: F.s },
    ];
    cornice(out, L, run, 6.1);
  } else slab(out, 'pale', F, [-half - 0.2, half + 0.2], [5.8, 6.1], [0, depth + 0.2], trim, 'bt');
  quad(
    out,
    'wall',
    at(F, -half - 0.2, 6.1, 0),
    at(F, half + 0.2, 6.1, 0),
    at(F, half + 0.2, 6.1, depth + 0.2),
    at(F, -half - 0.2, 6.1, depth + 0.2),
    UP,
    flatRoof,
  );
  const e = depth - 0.25,
    a = half - 0.25,
    side = (t) => ({ o: at(F, t * a, 0, 0), s: t < 0 ? F.n : neg(F.n), n: t < 0 ? neg(F.s) : F.s });
  if (solid) {
    slab(out, 'wall', F, [-a - 0.15, a + 0.15], [6.1, 7.15], [e - 0.15, e + 0.15], white, 'u');
    for (const t of [-1, 1])
      slab(
        out,
        'wall',
        F,
        [t * a - 0.15, t * a + 0.15],
        [6.1, 7.15],
        [0.05, e - 0.15],
        white,
        'ubf',
      );
    return;
  }
  for (const t of [-1, 1])
    slab(
      out,
      'pale',
      F,
      t < 0 ? [-a - 0.17, -a + 1.1] : [a - 1.1, a + 0.17],
      [6.1, 7.08],
      [e - 0.17, e + 0.17],
      trim,
      'u',
    );
  railing(out, L, F, -a + 1.1, a - 1.1, 6.1, e, 0.95);
  for (const t of [-1, 1]) {
    const G = side(t);
    slab(
      out,
      'pale',
      F,
      [t * a - 0.17, t * a + 0.17],
      [6.1, 7.08],
      [e - 1.1, e - 0.17],
      trim,
      'uf',
    );
    if (t < 0) railing(out, L, G, 0.1, e - 1.1, 6.1, 0, 0.95);
    else railing(out, L, G, -e + 1.1, -0.1, 6.1, 0, 0.95);
  }
}
/** Room over the south porch: low colonnade with solid ends. */
function southRoom(out, L) {
  const F = frame(2.45, -64.6, 180),
    [w, d, y, t] = [4.0, 2.5, 6.1, 9.5];
  slab(out, 'wall', F, [-w, w], [8.85, t], [0, d], white, 'b');
  for (const s of [-1, 1])
    slab(out, 'wall', F, s < 0 ? [-w, -w + 0.7] : [w - 0.7, w], [y, 8.85], [0, d], white, 'btu');
  slab(out, 'wall', F, [-w + 0.7, w - 0.7], [y, 7.15], [d - 0.3, d], white, 'lru');
  if (L > 0)
    for (const s of [-2.2, -1.1, 0, 1.1, 2.2])
      slab(out, 'pale', F, [s - 0.17, s + 0.17], [7.15, 8.85], [d - 0.32, d - 0.02], trim, 'tu');
  slab(out, 'pale', F, [-w - 0.18, w + 0.18], [t, t + 0.2], [0, d + 0.18], trim, 'b');
}
/** Vestibule at the north end with its hollow corners and the round iron canopy. */
function vestibule(out, L) {
  const cx = 0.55,
    z0 = L ? 51.9 : 52.1;
  if (!L) {
    const F = frame(cx, 59.9, 0);
    prism(
      out,
      'wall',
      [
        [cx - 5.1, z0],
        [cx + 5.1, z0],
        [cx + 5.1, 57],
        [cx + 3.8, 59.9],
        [cx - 3.8, 59.9],
        [cx - 5.1, 57],
      ],
      FOOT,
      7.2,
      white,
      { topTint: flatRoof },
    );
    panel(out, 'glass', F, -1.2, 1.2, 0.5, 3.8, 0.04, dark);
    lathe(
      out,
      'iron',
      [cx, 60.05],
      [
        [3.05, 3.88],
        [3.1, 4.7],
      ],
      8,
      iron,
    );
    lathe(
      out,
      'roof',
      [cx, 60.05],
      [
        [3.1, 4.7],
        [1.6, 5.55],
        [0.2, 6.2],
      ],
      8,
      lead,
    );
    for (const s of [-2.35, 2.35])
      slab(out, 'iron', F, [s - 0.22, s + 0.22], [FOOT, 3.9], [1.1, 1.5], iron, 'btu');
    return;
  }
  const curve =
      L > 1
        ? [
            [4.45, 57.3],
            [4.0, 57.75],
            [3.7, 58.35],
            [3.6, 59.0],
          ]
        : [
            [4.0, 57.9],
            [3.6, 59.0],
          ],
    half = [
      [5.25, z0],
      [5.25, 56.8],
      [4.7, 56.8],
      [4.7, 57.3],
      ...curve,
      [3.85, 59.0],
      [3.85, 59.9],
    ],
    ring = [
      ...half.map(([x, z]) => [cx + x, z]),
      ...[...half].reverse().map(([x, z]) => [cx - x, z]),
    ],
    N = ring.length,
    line = [];
  for (let i = 0; i + 1 < N; i++) {
    const [a, b] = [ring[i], ring[i + 1]],
      l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    line.push({
      A: [a[0], 0, a[1]],
      B: [b[0], 0, b[1]],
      n: [(b[1] - a[1]) / l, 0, (a[0] - b[0]) / l],
    });
  }
  for (const e of line) {
    const w = Math.hypot(e.B[0] - e.A[0], e.B[2] - e.A[2]),
      G = { o: e.A, s: unit(sub(e.B, e.A)), n: e.n },
      front = Math.abs(e.n[2]) > 0.9 && w > 5,
      flank = w > 4.5 && !front;
    const door = front
      ? [
          {
            s: w / 2,
            half: 1.05,
            sill: 0.55,
            spring: 3.0,
            rise: 1.0,
            n: L > 1 ? 10 : 4,
            depth: 0.5,
            side: ['pale', warm],
            back: ['glass', dark],
          },
        ]
      : flank
        ? [
            {
              s: w * 0.55,
              half: 0.62,
              sill: 0.6,
              spring: 4.6,
              depth: 0.25,
              side: ['pale', warm],
              back: ['iron', screen],
            },
          ]
        : [];
    if (L > 1) wall(out, 'wall', G, 0, w, 0.5, 6.35, 0, white, door);
    else {
      panel(out, 'wall', G, 0, w, 0.5, 6.35, 0, white);
      for (const o of door)
        panel(
          out,
          'glass',
          G,
          o.s - o.half,
          o.s + o.half,
          o.sill,
          o.spring + (o.rise ?? 0) * 0.8,
          0.04,
          front ? dark : screen,
        );
    }
    if (L < 2) continue;
    if (front)
      archBand(
        out,
        'pale',
        G,
        { s: w / 2, half: 1.05, sill: 0.55, spring: 3.0, rise: 1.0, n: 10 },
        0.7,
        0,
        0.1,
        warm,
      );
    if (flank)
      for (const s of [w * 0.55 - 1.15, w * 0.55 + 1.15])
        slab(out, 'pale', G, [s - 0.25, s + 0.25], [0.5, 5.4], [0, 0.09], trim, 'btu');
  }
  if (L > 0)
    mould(
      out,
      'stone',
      line,
      [
        [0.07, FOOT],
        [0.07, 0.45],
        [0, 0.5],
      ],
      coping,
    );
  else prism(out, 'stone', ring, FOOT, 0.5, coping, { top: false });
  if (L > 1) {
    mould(
      out,
      'pale',
      line,
      [
        [0, 5.35],
        [0.08, 5.4],
        [0.08, 5.6],
        [0, 5.65],
      ],
      trim,
    );
    mould(
      out,
      'pale',
      line,
      [
        [0, 5.95],
        [0.1, 6.0],
        [0.3, 6.2],
        [0.3, 6.35],
        [0, 6.45],
      ],
      trim,
    );
  } else
    mould(
      out,
      'pale',
      line,
      [
        [0, 6.05],
        [0.28, 6.2],
        [0.28, 6.4],
        [0, 6.45],
      ],
      trim,
    );
  mould(
    out,
    'wall',
    line,
    [
      [-0.05, 6.4],
      [-0.05, 7.2],
      [-0.4, 7.2],
      [-0.4, 6.55],
    ],
    white,
  );
  flat(
    out,
    'wall',
    ring.map(([x, z]) => [cx + (x - cx) * 0.93, z === z0 ? z : z0 + (z - z0) * 0.95]),
    6.55,
    flatRoof,
  );
  const c = [cx, 60.05],
    n = [6, 10, 18, 36][L],
    r = 3.05;
  lathe(
    out,
    'iron',
    c,
    [
      [r - 0.12, 3.88],
      [r, 3.96],
      [r, 4.5],
      [r + 0.1, 4.6],
      [r + 0.1, 4.7],
      [r - 0.3, 4.7],
    ],
    n,
    iron,
  );
  lathe(
    out,
    'roof',
    c,
    L > 1
      ? [
          [2.75, 4.7],
          [2.2, 5.3],
          [1.4, 5.72],
          [0.35, 5.9],
        ]
      : [
          [2.75, 4.7],
          [1.6, 5.65],
          [0.3, 5.9],
        ],
    n,
    lead,
    { cap: true },
  );
  if (L > 0)
    lathe(
      out,
      'iron',
      c,
      [
        [0.4, 5.86],
        [0.4, 6.0],
        [0.16, 6.06],
        [0.3, 6.22],
        [0.2, 6.4],
        [0.03, 6.62],
      ],
      L > 1 ? 10 : 5,
      iron,
    );
  const disc = Array.from({ length: n + 1 }, (_, i) => {
    const a = -Math.PI / 2 + (i * Math.PI) / n;
    return [
      c[0] + (r - 0.12) * Math.sin(a),
      Math.max(59.9, c[1] - 0.15 + (r - 0.12) * Math.cos(a) + 0.15),
    ];
  });
  for (let i = 1; i + 1 < disc.length; i++)
    tri(
      out,
      'wall',
      [disc[0][0], 3.88, disc[0][1]],
      [disc[i][0], 3.88, disc[i][1]],
      [disc[i + 1][0], 3.88, disc[i + 1][1]],
      DOWN,
      shade,
    );
  const G = frame(cx, 59.9, 0);
  if (L > 2)
    for (let i = 0; i < 54; i++) {
      const a = ((i - 26.5) * 1.12 * Math.PI) / 54,
        K = {
          o: [c[0] + (r + 0.05) * Math.sin(a), 0, c[1] + (r + 0.05) * Math.cos(a)],
          s: [Math.cos(a), 0, -Math.sin(a)],
          n: [Math.sin(a), 0, Math.cos(a)],
        };
      slab(out, 'iron', K, [-0.055, 0.055], [4.7, 4.9], [-0.03, 0.03], iron, 'u');
    }
  if (L > 1)
    slab(
      out,
      'iron',
      { ...G, o: [cx, 0, c[1]] },
      [-0.4, 0.4],
      [4.0, 5.1],
      [r - 0.05, r + 0.14],
      bar,
      'u',
    );
  for (const t of [-1, 1]) {
    slab(out, 'iron', G, [t * 2.35 - 0.2, t * 2.35 + 0.2], [0.15, 3.9], [1.1, 1.5], iron, 'btu');
    quad(
      out,
      'iron',
      at(G, t * 2.35 - 0.2, 0.15, 1.1),
      at(G, t * 2.35 + 0.2, 0.15, 1.1),
      at(G, t * 2.35 + 0.2, 3.9, 1.1),
      at(G, t * 2.35 - 0.2, 3.9, 1.1),
      neg(G.n),
      iron,
    );
    if (L < 1) continue;
    slab(out, 'iron', G, [t * 2.35 - 0.36, t * 2.35 + 0.36], [0, 1.0], [0.94, 1.66], iron, 'u');
    if (L < 2) continue;
    slab(out, 'iron', G, [t * 2.35 - 0.03, t * 2.35 + 0.03], [1.0, 1.1], [0, 0.94], iron, 'bf');
    for (const h of [1.8, 2.5, 3.2])
      slab(
        out,
        'iron',
        G,
        [t * 2.35 - 0.025, t * 2.35 + 0.025],
        [h, h + 0.05],
        [0, 1.1],
        iron,
        'bf',
      );
    for (const d of [0.3, 0.7])
      slab(
        out,
        'iron',
        G,
        [t * 2.35 - 0.025, t * 2.35 + 0.025],
        [1.1, 3.88],
        [d - 0.025, d + 0.025],
        iron,
        'tu',
      );
    slab(out, 'iron', G, [t * 2.35 - 0.3, t * 2.35 + 0.3], [2.75, 3.2], [1.02, 1.62], iron, '');
  }
  slab(out, 'pale', G, [-3.2, 3.2], [FOOT, 0.08], [0, 3.3], trim, 'bu');
  slab(out, 'pale', G, [-1.95, 1.95], [0.08, 0.32], [0, 0.95], trim, 'bu');
  slab(out, 'pale', G, [-1.7, 1.7], [0.32, 0.55], [0, 0.5], trim, 'bu');
}
/** Raised landing with railing and side stairs before a tall bay (centre s on the west side). */
function landing(out, L, s) {
  const F = WEST,
    [w, d0, d1, y] = [4.4, 0.6, 5.0, 0.95];
  slab(out, 'stone', F, [s - w, s + w], [FOOT, y - 0.12], [d0, d1], plinth, 'btu');
  slab(
    out,
    'stone',
    F,
    [s - w - 0.08, s + w + 0.08],
    [y - 0.12, y],
    [d0, d1 + 0.08],
    coping,
    L ? 'b' : 'bu',
  );
  if (!L) return;
  for (const t of [-1, 1]) {
    const steps = L > 1 ? 5 : 1,
      e0 = s + t * w;
    for (let i = 0; i < steps; i++) {
      const far = e0 + t * (steps > 1 ? 0.36 * (steps - i) : 1.2),
        h = steps > 1 ? ((i + 1) * (y - 0.12)) / (steps + 0.6) : 0.5;
      slab(
        out,
        'pale',
        F,
        t < 0 ? [far, e0] : [e0, far],
        [steps > 1 && i ? (i * (y - 0.12)) / (steps + 0.6) : FOOT, h],
        [d0 + 0.5, d0 + 2.3],
        trim,
        t < 0 ? 'bru' : 'blu',
      );
    }
    if (L > 1)
      for (const d of [d0 + 0.32, d0 + 2.4]) {
        const q = (k, h, e) => at(F, e0 + t * k, h, d + e);
        for (const e of [-0.1, 0.1])
          quad(
            out,
            'pale',
            q(0, FOOT, e),
            q(2.0, FOOT, e),
            q(2.0, 0.75, e),
            q(0, 1.75, e),
            e > 0 ? F.n : neg(F.n),
            trim,
          );
        quad(
          out,
          'pale',
          q(0, 1.75, -0.1),
          q(2.0, 0.75, -0.1),
          q(2.0, 0.75, 0.1),
          q(0, 1.75, 0.1),
          UP,
          trim,
        );
        quad(
          out,
          'pale',
          q(2.0, FOOT, -0.1),
          q(2.0, 0.75, -0.1),
          q(2.0, 0.75, 0.1),
          q(2.0, FOOT, 0.1),
          F.s.map((v) => v * t),
          trim,
        );
      }
    const G = {
      o: at(F, s + t * (w - 0.2), 0, 0),
      s: t < 0 ? F.n : neg(F.n),
      n: t < 0 ? neg(F.s) : F.s,
    };
    if (t < 0) railing(out, L, G, d0 + 2.55, d1 - 0.45, y, 0);
    else railing(out, L, G, -d1 + 0.45, -d0 - 2.55, y, 0);
    slab(
      out,
      'pale',
      F,
      t < 0 ? [s - w, s - w + 0.5] : [s + w - 0.5, s + w],
      [y, y + 1.05],
      [d1 - 0.45, d1],
      trim,
      'u',
    );
  }
  railing(out, L, F, s - w + 0.5, s + w - 0.5, y, d1 - 0.2);
  if (L > 2)
    for (const k of [-2.6, 0, 2.6]) {
      const o = { s: s + k, half: 0.55, sill: -0.05, spring: 0.1, rise: 0.4, n: 8 };
      archBand(out, 'stone', F, o, 0.22, d1, d1 + 0.06, coping);
      const f = arch(0.55, 0.1, 0.4, 8).map(([a, h]) => at(F, a + s + k, h, d1 + 0.03));
      for (let i = 1; i + 1 < f.length; i++) tri(out, 'glass', f[0], f[i], f[i + 1], F.n, dark);
      panel(out, 'glass', F, s + k - 0.55, s + k + 0.55, -0.05, 0.1, d1 + 0.03, dark);
    }
}
/** Garden terrace along the north half of the east side. */
function terrace(out, L) {
  const [x0, x1, z0, z1, y] = [-21.9, -12.5, 7.4, 49.8, 0.95],
    E = frame(x0, 0, 270);
  prism(
    out,
    'stone',
    [
      [x0, z0],
      [x1, z0],
      [x1, z1],
      [x0, z1],
    ],
    FOOT,
    y,
    plinth,
    { topTint: coping },
  );
  if (!L) return;
  railing(out, L, E, z0 + 0.25, z1 - 0.25, y, -0.25);
  railing(out, L, frame(0, z1, 0), x0 + 0.5, x1 - 0.4, y, -0.25);
  railing(out, L, frame(0, z0, 180), -x1 + 0.4, -x0 - 0.5, y, -0.25);
}
function palace(out, L) {
  const level = plan(L),
    outline = level.flatMap(([F, list]) => edges(F, list)),
    whole = joined(Object.assign([...outline], { closed: true }));
  for (const e of outline) segment(out, L, e);
  if (L) {
    const low = (e) => e.kind !== 'gallery' && !(e.kind === 'return' && e.of[3] === 'gallery');
    for (const run of runs(outline, low))
      mould(
        out,
        'stone',
        joined(run),
        [
          [0.08, FOOT],
          [0.08, 0.85],
          [0, 0.95],
        ],
        plinth,
      );
    const plain = (e) =>
      e.storeys < 3 && !/side|porch/.test(e.kind === 'return' ? e.of[3] : e.kind);
    for (const run of runs(outline, plain)) parapet(out, L, joined(run), 10.85, 0.85);
    flat(out, 'wall', ringOf(whole, -0.4), 10.95, flatRoof);
  } else {
    for (const e of whole)
      for (const [slot, h0, h1, tint] of [
        ['stone', FOOT, 0.95, plinth],
        ['wall', 0.95, 11.7, white],
      ])
        quad(
          out,
          slot,
          e.A.with(1, h0),
          e.B.with(1, h0),
          e.B.with(1, h1),
          e.A.with(1, h1),
          e.n,
          tint,
        );
    flat(out, 'wall', ringOf(whole, 0), 11.7, flatRoof);
  }
  cornice(out, L, whole, 6.1);
  cornice(out, L, whole, 10.85, true);
  crossBlock(out, L, level, 29.3, 43.4, 5.6);
  crossBlock(out, L, level, -57.4, -43.3, 0);
  gable(out, L);
  hallRoof(out);
  vestibule(out, L);
  carriagePorch(out, L, frame(14.05, -7, 90), 2.95, 6.65, [-1.84, -1.16, 1.16, 1.84], false);
  carriagePorch(out, L, frame(2.45, -64.6, 180), 4.15, 9.1, [-1.9, 0, 1.9], true);
  southRoom(out, L);
  for (const s of [-43.5, 43.5]) landing(out, L, s);
  terrace(out, L);
}
export const buildCloseup = (out) => palace(out, 3);
export const buildStreet = (out) => palace(out, 2);
export const buildDistrict = (out) => palace(out, 1);
export const buildSkyline = (out) => palace(out, 0);
