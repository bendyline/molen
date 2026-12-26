/**
 * Parliament House, Islamabad: white terraces with long rows of deep-set windows, two upper wings with
 * overhanging parapet bands, and between them a tall blank block that carries a black inscription band
 * and the national flag.
 *
 * Model axes: +Z the front toward Constitution Avenue (west-southwest), +X to the right as seen from
 * there, y 0 the forecourt. Outline after OSM way 23511096; steps and heights are solved from open photographs.
 */
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';

export const surfaces = {
  wall: { graph: 'concrete_plain', slot: 'wall', roughness: 0.86, metallic: 0 },
  roof: { graph: 'membrane', slot: 'roof', roughness: 0.92, metallic: 0 },
  glass: {
    localRef: 'palette:#fefefe',
    name: 'Deep-set tinted windows',
    slot: 'window',
    roughness: 0.35,
    metallic: 0.05,
  },
  trim: {
    localRef: 'palette:#ffffff',
    name: 'Inscription band, flag, planting and roof equipment',
    slot: 'trim',
    roughness: 0.85,
    metallic: 0,
  },
  base: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.9, metallic: 0 },
};

const white = rgb('e9e4d9'),
  white2 = rgb('d9d4c9'),
  joint = rgb('c3beb3'),
  soffit = rgb('cfcabf'),
  roofTint = rgb('bdb9ae'),
  terraceTint = rgb('c9c4b8'),
  pane = rgb('41474a'),
  farPane = rgb('6a6d6b'),
  black = rgb('2c2f31'),
  script = rgb('8f908e'),
  leaf = rgb('5b7148'),
  leaf2 = rgb('6d8354'),
  flagGreen = rgb('2f6147'),
  steel = rgb('b7bab8'),
  plant = rgb('a6a293'),
  panelBlue = rgb('51607a');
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

/** Outline of the mapped building, half width and half depth. */
const W1 = 54.25,
  D1 = 55.75;
/** Second storey, upper wings and tall block. */
const W2 = 48.1,
  F2 = 47,
  B2 = -51;
const WI = 18.1,
  WO = 44.4,
  F3 = 43,
  B3 = -49.5;
const NAVE = 14.75,
  HALL = 18.75,
  STAGE = 28.8,
  Z1 = 17.6,
  Z2 = 9.5,
  Z3 = -16;
/** Heights over the forecourt. */
const T1 = 8,
  T2 = 12,
  T4 = 18.2,
  TOP = 22.9;
const FOOT = -8,
  PITCH = 3.95,
  PANE = 1.45;

/** A wall with a row of equal deep-set windows. */
function windowRow(
  out,
  F,
  half,
  h0,
  h1,
  d,
  detail,
  { sill, head, n, depth = 1.2, from = -((n - 1) / 2) * PITCH },
) {
  const at0 = (i) => from + i * PITCH;
  if (detail === 2) {
    const list = Array.from({ length: n }, (_, i) => ({
      s: at0(i),
      half: PANE,
      sill,
      spring: head,
      rise: 0,
      depth,
      back: ['glass', pane],
      side: ['wall', white2],
    }));
    wall(out, 'wall', F, half[0], half[1], h0, h1, d, white, list);
    return;
  }
  panel(out, 'wall', F, half[0], half[1], h0, h1, d, white);
  if (detail === 1)
    for (let i = 0; i < n; i++)
      panel(out, 'glass', F, at0(i) - PANE, at0(i) + PANE, sill, head, d + 0.05, pane);
  else panel(out, 'glass', F, at0(0) - PANE, at0(n - 1) + PANE, sill, head, d + 0.08, farPane);
}
const SIDES = (w, f, b) => [
  { F: frame(0, 0, 0), half: w, d: f },
  { F: frame(0, (f + b) / 2, 90), half: (f - b) / 2, d: w },
  { F: frame(0, 0, 180), half: w, d: -b },
  { F: frame(0, (f + b) / 2, 270), half: (f - b) / 2, d: w },
];
/** One of the two lower storeys, its terrace and the low upstand around it. */
function storey(out, w, f, b, h0, h1, row, detail) {
  SIDES(w, f, b).forEach(({ F, half, d }, i) => {
    const n = i % 2 ? Math.floor((2 * half - 2.6) / PITCH) : row.n;
    windowRow(out, F, [-half, half], h0, h1, d, detail, { ...row, n });
    if (detail === 2) {
      slab(out, 'wall', F, [-half, half], [h1 - 0.45, h1], [d - 0.35, d], white, 'fu');
    }
  });
  const y = detail === 2 ? h1 - 0.45 : h1;
  flat(
    out,
    'roof',
    [
      [-w, f],
      [w, f],
      [w, b],
      [-w, b],
    ],
    y,
    terraceTint,
  );
}
/** Upper wing: piers and windows behind two overhanging bands, plain on the side of the tall block. */
function wing(out, k, detail) {
  const x0 = WI,
    x1 = WO,
    s = (x) => k * x;
  const cx = (x0 + x1) / 2,
    half = (x1 - x0) / 2,
    mid = (F3 + B3) / 2,
    deep = (F3 - B3) / 2,
    inset = 1.1;
  const faces = [
    {
      F: frame(s(cx), 0, 0),
      a: -half,
      b: half,
      d: F3,
      out: k,
      n: 6,
      from: k > 0 ? 20.4 - cx : cx - 20.4 - 5 * PITCH,
    },
    {
      F: frame(0, mid, k * 90),
      a: -deep,
      b: deep,
      d: x1,
      out: 0,
      n: 22,
      from: -((22 - 1) / 2) * PITCH,
    },
    {
      F: frame(s(cx), 0, 180),
      a: -half,
      b: half,
      d: -B3,
      out: -k,
      n: 6,
      from: k > 0 ? cx - 20.4 - 5 * PITCH : 20.4 - cx,
    },
  ];
  for (const f of faces) {
    // The core stands back from the bands on the open sides.
    const a = f.a + (f.out <= 0 ? inset : 0),
      b = f.b - (f.out >= 0 ? inset : 0);
    for (const [h0, h1, sill, head] of [
      [T2 - 0.45, 13.3, T2 + 0.05, 13.3],
      [15, 16.6, 15.05, 16.6],
    ])
      windowRow(out, f.F, [a, b], h0, h1, f.d - inset, detail, {
        sill,
        head: head - 0.02,
        n: f.n,
        depth: 0.45,
        from: f.from,
      });
    for (const [h0, h1] of [
      [13.3, 15],
      [16.6, T4],
    ])
      panel(out, 'wall', f.F, f.a, f.b, h0, h1, f.d, white);
  }
  // Undersides and tops of the bands, seen as rings around the core.
  const ring = [
    [s(x0), F3],
    [s(x1), F3],
    [s(x1), B3],
    [s(x0), B3],
  ];
  for (const y of [13.3, 16.6]) {
    flat(
      out,
      'wall',
      [
        [s(x0), F3],
        [s(x1), F3],
        [s(x1), F3 - inset],
        [s(x0), F3 - inset],
      ],
      y,
      soffit,
      false,
    );
    flat(
      out,
      'wall',
      [
        [s(x0), B3 + inset],
        [s(x1), B3 + inset],
        [s(x1), B3],
        [s(x0), B3],
      ],
      y,
      soffit,
      false,
    );
    flat(
      out,
      'wall',
      [
        [s(x1 - inset), F3 - inset],
        [s(x1), F3 - inset],
        [s(x1), B3 + inset],
        [s(x1 - inset), B3 + inset],
      ],
      y,
      soffit,
      false,
    );
  }
  flat(
    out,
    'wall',
    [
      [s(x0), F3],
      [s(x1), F3],
      [s(x1), F3 - inset],
      [s(x0), F3 - inset],
    ],
    15,
    white2,
  );
  flat(
    out,
    'wall',
    [
      [s(x0), B3 + inset],
      [s(x1), B3 + inset],
      [s(x1), B3],
      [s(x0), B3],
    ],
    15,
    white2,
  );
  flat(
    out,
    'wall',
    [
      [s(x1 - inset), F3 - inset],
      [s(x1), F3 - inset],
      [s(x1), B3 + inset],
      [s(x1 - inset), B3 + inset],
    ],
    15,
    white2,
  );
  flat(out, 'roof', ring, T4, roofTint);
  // Plain inner side toward the slot beside the tall block; bands show their ends there.
  const I = frame(0, (F3 + Z1) / 2, k * -90);
  const inner = (z0, z1, h0, h1) => {
    const [a, b] = [k * (z0 - (F3 + Z1) / 2), k * (z1 - (F3 + Z1) / 2)].sort((m, n) => m - n);
    panel(out, 'wall', I, a, b, h0, h1, -x0, white2);
  };
  inner(Z1, F3 - inset, T2 - 0.45, T4);
  inner(F3 - inset, F3, 13.3, 15);
  inner(F3 - inset, F3, 16.6, T4);
  inner(B3, B3 + inset, 13.3, 15);
  inner(B3, B3 + inset, 16.6, T4);
  if (detail === 2) {
    for (let i = 0; i < 17; i++) {
      const z = 33 - i * 4.6;
      for (const x of [WO - 11.6, WO - 2.2]) {
        const G = frame(s(x - 4), z, 0);
        const p = (a, h, d) => at(G, a, h, d);
        quad(
          out,
          'trim',
          p(-4.2, T4 + 0.25, 1),
          p(4.2, T4 + 0.25, 1),
          p(4.2, T4 + 0.95, -1),
          p(-4.2, T4 + 0.95, -1),
          [0, 1, 0.3],
          panelBlue,
        );
        quad(
          out,
          'trim',
          p(-4.2, T4, -1),
          p(4.2, T4, -1),
          p(4.2, T4 + 0.95, -1),
          p(-4.2, T4 + 0.95, -1),
          [0, 0, -1],
          plant,
        );
        for (const e2 of [-4.2, 4.2])
          quad(
            out,
            'trim',
            p(e2, T4, 1),
            p(e2, T4, -1),
            p(e2, T4 + 0.95, -1),
            p(e2, T4 + 0.25, 1),
            [e2, 0, 0],
            plant,
          );
        quad(
          out,
          'trim',
          p(-4.2, T4, 1),
          p(4.2, T4, 1),
          p(4.2, T4 + 0.25, 1),
          p(-4.2, T4 + 0.25, 1),
          [0, 0, 1],
          plant,
        );
      }
    }
  } else {
    for (const x of [WO - 15.6, WO - 6.2])
      flat(
        out,
        'trim',
        [
          [s(x - 4.2), 33.5],
          [s(x + 4.2), 33.5],
          [s(x + 4.2), -42],
          [s(x - 4.2), -42],
        ],
        T4 + 0.3,
        rgb('8a8d8f'),
      );
  }
}
/** The tall block: narrow in front, two steps wider toward the back. */
function tall(out, detail) {
  const F = frame(0, 0, 0);
  const b1 = 13.95,
    bw = 9.7,
    rec = 0.6;
  // Front, open where the inscription sits.
  panel(out, 'wall', F, -NAVE, NAVE, b1, TOP, F2, white);
  if (detail) {
    for (const k of [-1, 1])
      panel(out, 'wall', F, k < 0 ? -NAVE : bw, k < 0 ? -bw : NAVE, T2, b1, F2, white);
    quad(
      out,
      'wall',
      at(F, -bw, b1, F2),
      at(F, bw, b1, F2),
      at(F, bw, b1, F2 - rec),
      at(F, -bw, b1, F2 - rec),
      DOWN,
      white2,
    );
    for (const k of [-1, 1])
      quad(
        out,
        'wall',
        at(F, k * bw, T2, F2),
        at(F, k * bw, b1, F2),
        at(F, k * bw, b1, F2 - rec),
        at(F, k * bw, T2, F2 - rec),
        [-k, 0, 0],
        white2,
      );
    panel(out, 'trim', F, -bw, bw, T2, b1, F2 - rec, black);
    panel(out, 'trim', F, -6.6, 6.6, T2 + 0.35, b1 - 0.35, F2 - rec + 0.05, script);
    for (const k of [-1, 1]) {
      const c = k * 8.15,
        p = [
          [c - 1.05, (T2 + b1) / 2],
          [c - 0.35, b1 - 0.35],
          [c + 0.35, b1 - 0.35],
          [c + 1.05, (T2 + b1) / 2],
          [c + 0.35, T2 + 0.35],
          [c - 0.35, T2 + 0.35],
        ];
      for (let i = 1; i < 5; i++)
        tri(
          out,
          'trim',
          at(F, ...p[0], F2 - rec + 0.05),
          at(F, ...p[i], F2 - rec + 0.05),
          at(F, ...p[i + 1], F2 - rec + 0.05),
          F.n,
          script,
        );
    }
  } else {
    panel(out, 'wall', F, -NAVE, NAVE, T2, b1, F2, white);
    panel(out, 'trim', F, -bw, bw, T2, b1, F2 + 0.08, rgb('4a4c4d'));
  }
  // Sides and steps.
  for (const k of [-1, 1]) {
    const side = (x, z0, z1, h0) => {
      panel(
        out,
        'wall',
        frame(0, 0, k * 90),
        k > 0 ? -z0 : z1,
        k > 0 ? -z1 : z0,
        h0,
        TOP,
        x,
        white,
      );
    };
    side(NAVE, F2, Z1, T2 - 0.45);
    side(HALL, Z1, Z2, T4);
    side(STAGE, Z2, Z3, T4);
    panel(out, 'wall', F, k > 0 ? NAVE : -HALL, k > 0 ? HALL : -NAVE, T2 - 0.45, TOP, Z1, white);
    panel(out, 'wall', F, k > 0 ? HALL : -STAGE, k > 0 ? STAGE : -HALL, T4, TOP, Z2, white);
  }
  panel(out, 'wall', frame(0, 0, 180), -STAGE, STAGE, T4, TOP, -Z3, white);
  flat(
    out,
    'roof',
    [
      [-NAVE, F2],
      [NAVE, F2],
      [NAVE, Z1],
      [HALL, Z1],
      [HALL, Z2],
      [STAGE, Z2],
      [STAGE, Z3],
      [-STAGE, Z3],
      [-STAGE, Z2],
      [-HALL, Z2],
      [-HALL, Z1],
      [-NAVE, Z1],
    ],
    TOP,
    roofTint,
  );
  // Lower rear stage and the roof between the wings.
  slab(out, 'wall', frame(0, 0, 0), [-24, 24], [T4, 20.4], [-40, Z3], white, 'tbuf');
  panel(out, 'wall', frame(0, 0, 180), -24, 24, T4, 20.4, 40, white);
  flat(
    out,
    'roof',
    [
      [-24, Z3],
      [24, Z3],
      [24, -40],
      [-24, -40],
    ],
    20.4,
    roofTint,
  );
  flat(
    out,
    'roof',
    [
      [-WI, Z1],
      [WI, Z1],
      [WI, B3],
      [-WI, B3],
    ],
    T4,
    roofTint,
  );
  panel(out, 'wall', frame(0, 0, 180), -WI, WI, T2 - 0.45, T4, -B3 - 1.1, white);
  if (detail === 2) {
    // Panel joints, a low upstand and the roof equipment.
    for (let i = 1; i < 6; i++)
      slab(
        out,
        'wall',
        F,
        [-NAVE, NAVE],
        [TOP - i * 1.72 - 0.03, TOP - i * 1.72 + 0.03],
        [F2, F2 + 0.03],
        joint,
        'blr',
      );
    for (const x of [-NAVE + 1.7, NAVE - 1.7])
      for (const z of [40, 24])
        slab(out, 'trim', frame(x, z, 0), [-1.1, 1.1], [TOP, TOP + 1.3], [-1.5, 1.5], plant, 'u');
    for (const [x, z] of [
      [-24, 4],
      [24, 4],
      [-24, -10],
      [24, -10],
    ])
      slab(out, 'trim', frame(x, z, 0), [-1.8, 1.8], [TOP, TOP + 1.4], [-1.2, 1.2], plant, 'u');
  }
  // Flat dome over the assembly hall; only its top shows over the edge of the block.
  lathe(
    out,
    'roof',
    [0, 21],
    [
      [10, TOP],
      [8.2, TOP + 0.8],
      [5, TOP + 1.4],
      [0, TOP + 1.65],
    ],
    [8, 16, 28][detail],
    rgb('a79f90'),
    { turn: 0 },
  );
  if (detail) {
    lathe(
      out,
      'trim',
      [0, F2 - 2.5],
      [
        [0.14, TOP],
        [0.07, TOP + 9],
      ],
      detail === 2 ? 8 : 4,
      steel,
      { cap: true },
    );
    const P = (a, h, d) => [a, h, F2 - 2.5 + d];
    for (const [a, b, tint] of [
      [0.07, 0.8, white],
      [0.8, 3.1, flagGreen],
    ])
      for (const n of [1, -1])
        quad(
          out,
          'trim',
          P(a, TOP + 6.9, n * 0.03),
          P(b, TOP + 6.75, n * 0.03),
          P(b, TOP + 8.65, n * 0.03),
          P(a, TOP + 8.8, n * 0.03),
          [0, 0, n],
          tint,
        );
    if (detail === 2) {
      for (const [y0, y1, up] of [
        [8.8, 8.65, UP],
        [6.9, 6.75, DOWN],
      ])
        quad(
          out,
          'trim',
          P(0.07, TOP + y0, -0.03),
          P(3.1, TOP + y1, -0.03),
          P(3.1, TOP + y1, 0.03),
          P(0.07, TOP + y0, 0.03),
          up,
          flagGreen,
        );
      quad(
        out,
        'trim',
        P(3.1, TOP + 6.75, -0.03),
        P(3.1, TOP + 8.65, -0.03),
        P(3.1, TOP + 8.65, 0.03),
        P(3.1, TOP + 6.75, 0.03),
        [1, 0, 0],
        flagGreen,
      );
    }
  }
}
/** Planted terraces on both sides of the entrance, with hedges that hang over their edge. */
function forecourt(out, detail) {
  const gap = 12,
    z1 = D1 + 6,
    top = 3.6;
  for (const k of [-1, 1]) {
    const F = frame(k * ((gap + W1) / 2), 0, 0),
      h = (W1 - gap) / 2;
    slab(out, 'base', F, [-h, h], [FOOT, top], [D1, z1], white2, 'bu');
    slab(out, 'trim', F, [-h + 0.4, h - 0.4], [top, top + 0.95], [z1 - 1.9, z1 - 0.25], leaf, 'u');
    const n = detail === 2 ? 14 : detail ? 5 : 1;
    for (let i = 0; i < n; i++) {
      const a = -h + 0.4 + (i * (2 * h - 0.8)) / n,
        b = a + (2 * h - 0.8) / n,
        drop = detail === 2 ? 1.1 + 0.55 * Math.sin(i * 2.3 + k) + 0.35 * Math.sin(i * 5.1) : 1.1;
      slab(
        out,
        'trim',
        F,
        [a, b],
        [top - drop, top + (detail === 2 ? 0.7 : 0.95)],
        [z1 - 0.25, z1 + 0.28],
        i % 2 ? leaf : leaf2,
        'b',
      );
    }
  }
  // Entrance: piers and dark bays under the first terrace.
  const F = frame(0, 0, 0);
  if (detail === 2) {
    wall(
      out,
      'wall',
      F,
      -gap,
      gap,
      FOOT,
      4.05,
      D1,
      white,
      [-8, -4, 0, 4, 8].map((s) => ({
        s: s * (PITCH / 4),
        half: PANE + 0.15,
        sill: 0,
        spring: 3.4,
        rise: 0,
        depth: 2.2,
        back: ['glass', pane],
        side: ['wall', white2],
      })),
    );
    slab(out, 'base', F, [-gap, gap], [-0.4, 0.06], [D1, z1], terraceTint, 'blru');
    // Bushes on the first terrace.
    for (const [x, w] of [
      [-43, 3],
      [-36, 2.2],
      [-27, 2.6],
      [22, 2.2],
      [27, 3],
      [38, 2.4],
      [45, 2.8],
    ]) {
      slab(
        out,
        'trim',
        frame(x, 0, 0),
        [-w / 2, w / 2],
        [T1 - 0.45, T1 + 0.7],
        [D1 - 1.4, D1 - 0.35],
        leaf2,
        'u',
      );
      slab(
        out,
        'trim',
        frame(x, 0, 0),
        [-w / 2, w / 2],
        [T1 - 1.2, T1 + 0.55],
        [D1 - 0.35, D1 + 0.3],
        leaf,
        'b',
      );
    }
  } else panel(out, 'glass', F, -9.6, 9.6, 0, 3.4, D1 + 0.06, detail ? pane : farPane);
}
function build(out, detail) {
  // Ground storey and first storey share one wall plane.
  SIDES(W1, D1, -D1).forEach(({ F, half, d }, i) => {
    if (i || detail < 2) panel(out, 'wall', F, -half, half, FOOT, 4.05, d, white);
    else
      for (const k of [-1, 1])
        panel(out, 'wall', F, k < 0 ? -half : 12, k < 0 ? -12 : half, FOOT, 4.05, d, white);
  });
  storey(out, W1, D1, -D1, 4.05, T1, { sill: 4.3, head: 6.5, n: 27 }, detail);
  storey(out, W2, F2, B2, T1 - 0.45, T2, { sill: T1 - 0.4, head: 9.8, n: 23, depth: 1.5 }, detail);
  for (const k of [-1, 1]) wing(out, k, detail);
  tall(out, detail);
  forecourt(out, detail);
}
/** The far level is drawn without textures: each tint is multiplied by the mean tone of the surface that stands there near by. */
const PLAIN = {
  wall: [0.71, 0.71, 0.68],
  roof: [0.4, 0.4, 0.39],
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
      PLAIN[slot] ? tint.map((v, i) => v * PLAIN[slot][i]) : tint,
    ),
});
export const buildSkyline = (out) => build(plain(out), 0);
export const buildDistrict = (out) => build(out, 1);
export const buildMaster = (out) => build(out, 2);
