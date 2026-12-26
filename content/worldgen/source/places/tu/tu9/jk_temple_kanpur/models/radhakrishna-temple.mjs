/**
 * JK Temple (Shri Radhakrishna Temple), Kanpur: a white marble temple of five spires in one row over a long
 * two-storey front with a pillared porch, a taller rounded rear and a raised terrace with stairs on two sides.
 *
 * Model axes: +Z the porch and main stairs (east), +X to the right as seen from the front (north), y 0 the court.
 * The plan follows OpenStreetMap way 1164877870. Heights and depths come from cameras solved on five open
 * photographs, one of them with the reflection of the rear in the pond.
 */
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';

export const surfaces = {
  marble: { graph: 'stone_marble', slot: 'wall', roughness: 0.62, metallic: 0 },
  carved: { graph: 'stone_marble', slot: 'trim', roughness: 0.7, metallic: 0 },
  glass: {
    localRef: 'palette:#ffffff',
    name: 'Dark opening',
    slot: 'window',
    roughness: 0.3,
    metallic: 0,
  },
  stone: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.88, metallic: 0 },
  roof: { graph: 'concrete_plain', slot: 'roof', roughness: 0.92, metallic: 0 },
};

const white = rgb('e6e4dc'),
  bright = rgb('eeece5'),
  shade = rgb('cfccc2'),
  wallTint = rgb('c9c5b9'),
  wallLow = rgb('c0bcaf'),
  // the far level has no separate white rail: its wall takes the mean
  wallFar = rgb('d0cdc3'),
  line = rgb('b7b4aa'),
  cream = rgb('d9d1b9'),
  creamDark = rgb('c1b793'),
  dark = rgb('33353a'),
  dim = rgb('6b6a66'),
  inside = rgb('8d8a81'),
  terraceWall = rgb('b9b5a8'),
  paving = rgb('c3beb0'),
  roofTint = rgb('c4c1b7'),
  bronze = rgb('4a4136');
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
const BASE = -1.2, // foot of the terrace walls in the ground
  T = 1.95, // terrace
  FLOOR = 2.4,
  SLAB = 6.5, // underside of the balcony
  BALCONY = 7.1,
  ROOF = 10.9,
  HIGH = 13.4; // roof of the rear part
const rect = (x0, x1, z0, z1) => [
  [x0, z0],
  [x1, z0],
  [x1, z1],
  [x0, z1],
];
/** Frame of a straight wall between two plan points. */
function side(a, b) {
  const dx = b[0] - a[0],
    dz = b[1] - a[1];
  return {
    F: frame((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, Math.atan2(-dz, dx) / DEG),
    half: Math.hypot(dx, dz) / 2,
  };
}
const mirrorX = (list) => list.map(([x, z]) => [-x, z]).reverse();
/** Whole plan from its half with x above zero, front to rear. */
const both = (half) => [...mirrorX(half), ...half].reverse();
/** Every edge of a plan as a frame looking out. */
const edges = (ring) =>
  ring.map((a, i) => ({
    a,
    b: ring[(i + 1) % ring.length],
    ...side(ring[(i + 1) % ring.length], a),
  }));
/** Plan moved outward by `d`, corners mitred. */
function grow(ring, d) {
  return ring.map((p, i) => {
    const a = ring[(i + ring.length - 1) % ring.length],
      b = ring[(i + 1) % ring.length],
      n = [
        [a, p],
        [p, b],
      ].map(([u, v]) => {
        const l = Math.hypot(v[0] - u[0], v[1] - u[1]);
        return [(v[1] - u[1]) / l, -(v[0] - u[0]) / l];
      }),
      k = d / (1 + n[0][0] * n[1][0] + n[0][1] * n[1][1]);
    return [p[0] + (n[0][0] + n[1][0]) * k, p[1] + (n[0][1] + n[1][1]) * k];
  });
}
function box(out, slot, [x0, x1], [y0, y1], [z0, z1], tint, under = false, top = tint) {
  prism(out, slot, rect(x0, x1, z0, z1), y0, y1, tint, { topTint: top });
  if (under) flat(out, slot, rect(x0, x1, z0, z1), y0, tint, false);
}
/** Walls along the edges of a plan that pass `keep`. */
function skin(out, slot, ring, y0, y1, tint, keep = () => true) {
  for (const e of edges(ring)) if (keep(e)) panel(out, slot, e.F, -e.half, e.half, y0, y1, 0, tint);
}
/** Ledge around a plan: outer face, top and underside. */
function ledge(out, slot, ring, reach, y0, y1, tint, keep = () => true) {
  const o = grow(ring, reach),
    i = grow(ring, -0.02);
  ring.forEach((p, k) => {
    const j = (k + 1) % ring.length,
      n = [o[j][1] - o[k][1], 0, o[k][0] - o[j][0]];
    if (!keep({ a: p, b: ring[j] })) return;
    quad(
      out,
      slot,
      [o[k][0], y0, o[k][1]],
      [o[j][0], y0, o[j][1]],
      [o[j][0], y1, o[j][1]],
      [o[k][0], y1, o[k][1]],
      n,
      tint,
    );
    quad(
      out,
      slot,
      [o[k][0], y1, o[k][1]],
      [o[j][0], y1, o[j][1]],
      [i[j][0], y1, i[j][1]],
      [i[k][0], y1, i[k][1]],
      UP,
      tint,
    );
    quad(
      out,
      slot,
      [o[k][0], y0, o[k][1]],
      [o[j][0], y0, o[j][1]],
      [i[j][0], y0, i[j][1]],
      [i[k][0], y0, i[k][1]],
      DOWN,
      tint,
    );
  });
}

// ---------------------------------------------------------------- spires

/** Tower plan: corners at `a`, a bay of half width `c` that stands out to `b` on every side. */
function plan([cx, cz], [y, a, b, c]) {
  const q = [
      [-c, b],
      [c, b],
      [c, a],
      [a, a],
      [a, c],
    ],
    out = [];
  for (let k = 0; k < 4; k++)
    for (const [x, z] of q) {
      const [u, v] = [
        [x, z],
        [z, -x],
        [-x, -z],
        [-z, x],
      ][k];
      out.push([cx + u, y, cz + v]);
    }
  return out;
}
/** Square body through [height, half width] pairs, for the far levels. */
const squares = (out, c, levels, tint) =>
  lathe(
    out,
    'marble',
    c,
    levels.map(([y, a]) => [a * Math.SQRT2, y]),
    4,
    tint,
  );
/** Skin between tower plans given from the foot up. */
function stack(out, slot, c, levels, tint) {
  const R = levels.map((l) => plan(c, l));
  for (let i = 0; i + 1 < R.length; i++)
    for (let k = 0; k < 20; k++) {
      const j = (k + 1) % 20,
        [p, q, r, s] = [R[i][k], R[i][j], R[i + 1][j], R[i + 1][k]],
        w = [q[0] - p[0] || r[0] - s[0], q[2] - p[2] || r[2] - s[2]],
        l = Math.hypot(...w) || 1,
        n = [-w[1] / l, w[0] / l],
        dy = s[1] - p[1];
      quad(
        out,
        slot,
        p,
        q,
        r,
        s,
        [n[0] * dy, (p[0] - s[0]) * n[0] + (p[2] - s[2]) * n[1], n[1] * dy],
        tint,
      );
    }
}
/** Value of a curve given as [height, value] pairs. */
function along(curve, y) {
  for (let i = 0; i + 1 < curve.length; i++) {
    const [a, b] = [curve[i], curve[i + 1]];
    if (y <= b[0]) return a[1] + ((b[1] - a[1]) * (y - a[0])) / (b[0] - a[0]);
  }
  return curve[curve.length - 1][1];
}
/** Ribbed stone wheel, the dome over it and the kalasha. */
function crown(out, [x, z], y, r, ribs, top, detail) {
  // y: foot of the wheel, r: its radius, top: heights of [dome foot, dome top, ball, ball top, tip]
  const n = detail > 1 ? ribs * 2 : detail ? 10 : 5,
    h = top[0] - y,
    wave = detail > 1 ? (i) => (i % 2 ? 0.965 : 1.035) : null,
    wheel =
      detail > 1
        ? [
            [r * 0.55, y - 0.05],
            [r * 0.95, y + h * 0.18],
            [r, y + h * 0.48],
            [r * 0.9, y + h * 0.8],
            [r * 0.68, top[0]],
          ]
        : [
            [r * 0.55, y],
            [r, y + h * 0.45],
            [r * 0.66, top[0]],
          ];
  lathe(out, 'carved', [x, z], wheel, n, bright, { wave });
  const m = detail > 1 ? 10 : detail ? 6 : 4,
    [d0, d1, b0, b1, tip] = top,
    s = r * 0.17;
  const dome = [
    [r * 0.68, d0 - 0.02],
    [r * 0.6, d0 + (d1 - d0) * 0.4],
    [r * 0.3, d1],
  ];
  const tipOf = [
    [s * 1.9, b0 + (b1 - b0) * 0.35],
    [s * 1.7, b0 + (b1 - b0) * 0.62],
    [s * 0.7, b1],
    [s * 0.95, b1 + (tip - b1) * 0.2],
    [s * 0.35, b1 + (tip - b1) * 0.45],
  ];
  if (!detail)
    return lathe(
      out,
      'carved',
      [x, z],
      [
        [r * 0.66, d0],
        [r * 0.28, d1],
        [0.05, tip],
      ],
      m,
      bright,
    );
  lathe(
    out,
    'carved',
    [x, z],
    detail > 1 ? [...dome, ...tipOf] : [dome[0], dome[2], tipOf[0], [s * 0.35, tip - 0.4]],
    m,
    bright,
  );
  lathe(
    out,
    'glass',
    [x, z],
    detail > 1
      ? [
          [s * 0.35, b1 + (tip - b1) * 0.45],
          [0.02, tip],
        ]
      : [
          [s * 0.35, tip - 0.4],
          [0.02, tip],
        ],
    4,
    bronze,
  );
}

const MAIN = [0, -9.7];
/** Corner line, bay depth and bay width of the main spire from its foot to the wheel. */
const M_A = [
    [29.2, 3.95],
    [33.6, 3.93],
    [39.3, 3.45],
    [44.1, 2.9],
  ],
  M_B = [
    [29.2, 5.75],
    [33, 5.65],
    [36, 5.45],
    [38.2, 5.15],
    [40.5, 4.72],
    [43.3, 3.95],
    [44.1, 3.6],
  ],
  M_C = [
    [29.2, 2.25],
    [36, 2],
    [44.1, 1.4],
  ],
  M_P = [
    [29.2, 0.95],
    [44.1, 0.86],
  ];
function mainTower(out, detail) {
  const [x, z] = MAIN;
  if (!detail) {
    squares(
      out,
      MAIN,
      [
        [HIGH - 0.1, 5.3],
        [28.4, 5.3],
        [28.4, 5.9],
        [29.3, 5.7],
        [37, 4.8],
        [41, 4.1],
        [44.1, 3.2],
        [44.2, 1.9],
        [46.1, 1.9],
      ],
      white,
    );
    return crown(out, MAIN, 46, 4.25, 14, [49, 51.1, 51.6, 53, 55.3], 0);
  }
  const foot = [
      [HIGH - 0.1, 4.9, 6.05, 2.3],
      [16.2, 4.9, 6.05, 2.3],
      [16.3, 5.15, 6.3, 2.4],
      [17.1, 5.15, 6.3, 2.4],
      [17.3, 4.85, 6, 2.3],
      [18.5, 4.85, 6, 2.3],
      [18.6, 4.65, 5.85, 2.2],
    ],
    head = [
      [26.9, 4.65, 5.85, 2.2],
      [27.3, 4.9, 6.05, 2.3],
      [28.2, 4.95, 6.1, 2.3],
      [28.4, 5.25, 6.35, 2.4],
      [29.1, 5.3, 6.4, 2.4],
      [29.2, 4.3, 5.75, 2.2],
    ];
  if (detail > 1) stack(out, 'marble', MAIN, [...foot, ...head], white);
  else
    stack(
      out,
      'marble',
      MAIN,
      [
        [HIGH - 0.1, 4.8, 5.9, 2.2],
        [28.4, 4.8, 5.9, 2.2],
        [28.5, 5.25, 6.35, 2.4],
        [29.2, 5.25, 6.35, 2.4],
      ],
      white,
    );
  const ys = detail > 1 ? [29.2, 33, 36, 38.2, 40.5, 42.3, 43.3, 44.1] : [29.2, 38.2, 44.1];
  stack(
    out,
    'marble',
    MAIN,
    ys.map((y) => [y, along(M_A, y), along(M_B, y), along(M_C, y)]),
    white,
  );
  stack(
    out,
    'marble',
    MAIN,
    [
      [44.1, 2.9, 3.6, 1.4],
      [44.12, 0.2, 0.2, 0.1],
    ],
    white,
  );
  // corner piers: a pile of flaring stone bells
  const n = detail > 1 ? 8 : 2,
    h = 14.9 / n;
  for (const [i, k] of [
    [1, 1],
    [1, -1],
    [-1, -1],
    [-1, 1],
  ]) {
    const p = [];
    for (let j = 0; j < n; j++) {
      const y = 29.2 + j * h,
        r = along(M_P, y) * Math.SQRT2;
      p.push([r * 0.8, y], [r * 1.1, y + h * 0.55]);
    }
    p.push([along(M_P, 44.1) * 1.13, 44.1], [0.02, 44.14]);
    // the piers lean in with the spire: one lathe for each bell
    for (let j = 0; j + 1 < p.length; j++) {
      const c = (y) => along(M_A, y) + 0.02,
        ring = (q) =>
          [0, 1, 2, 3].map((g) => {
            const a = ((g + 0.5) * Math.PI) / 2;
            return [
              x + i * c(q[1]) + q[0] * Math.sin(a),
              q[1],
              z + k * c(q[1]) + q[0] * Math.cos(a),
            ];
          }),
        A = ring(p[j]),
        B = ring(p[j + 1]);
      for (let g = 0; g < 4; g++) {
        const a = ((g + 1) * Math.PI) / 2,
          o = [Math.sin(a), Math.cos(a)];
        const dy = p[j + 1][1] - p[j][1];
        quad(
          out,
          'carved',
          A[g],
          A[(g + 1) % 4],
          B[(g + 1) % 4],
          B[g],
          [o[0] * dy, p[j][0] - p[j + 1][0], o[1] * dy],
          j % 2 ? white : bright,
        );
      }
    }
  }
  for (let q = 0; q < 4; q++) mainBay(out, q * 90, detail);
  lathe(
    out,
    'marble',
    MAIN,
    [
      [2.9, 44.05],
      [2.6, 44.7],
      [2.6, 46.3],
    ],
    detail > 1 ? 12 : 6,
    shade,
  );
  crown(out, MAIN, 46, 4.25, 18, [49, 51.1, 51.6, 53, 55.3], detail);
}
/** Bay in the middle of each side: niche with a balcony, window storey, three stone bells on the spire. */
function mainBay(out, deg, detail) {
  const a = deg * DEG,
    F = frame(MAIN[0], MAIN[1], deg),
    B = 5.85;
  // canopy, niche, balcony
  slab(out, 'carved', F, [-1.96, 1.96], [26.2, 27.7], [B - 0.1, B + 1.05], bright, 'b');
  slab(out, 'carved', F, [-2, 2], [21.5, 22.7], [B - 0.1, B + 0.95], bright, 'b');
  panel(out, 'marble', F, -1.15, 1.15, 22.7, 26.2, B + 0.03, shade);
  panel(out, 'glass', F, -0.55, 0.55, 22.7, 24.4, B + 0.06, dark);
  if (detail > 1)
    for (const k of [-1, 1])
      slab(
        out,
        'marble',
        F,
        [k * 1.55 - 0.4, k * 1.55 + 0.4],
        [22.7, 26.2],
        [B - 0.02, B + 0.5],
        white,
        'btu',
      );
  // storey over the ledge
  const D = 5.75;
  slab(out, 'marble', F, [-1.9, 1.9], [29.15, 31.7], [D - 0.6, D + 0.42], white, 'bu');
  slab(out, 'carved', F, [-2.05, 2.05], [31.7, 32.15], [D - 0.7, D + 0.65], bright, 'b');
  panel(out, 'glass', F, -0.6, 0.6, 29.4, 31.1, D + 0.45, dark);
  if (detail < 2) return;
  tri(
    out,
    'carved',
    at(F, -1.2, 22.7, B + 0.9),
    at(F, 1.2, 22.7, B + 0.9),
    at(F, 0, 23.65, B + 0.9),
    F.n,
    bright,
  );
  tri(
    out,
    'carved',
    at(F, -1.2, 22.7, B + 0.9),
    at(F, 1.2, 22.7, B + 0.9),
    at(F, 0, 23.65, B + 0.9),
    neg(F.n),
    shade,
  );
  disc(out, F, 0, 22.75, 0.5, B + 0.93);
  disc(out, F, 0, 27, 0.42, B + 1.08);
  for (const s of [-1.45, -0.5, 0.5, 1.45])
    slab(out, 'carved', F, [s - 0.17, s + 0.17], [20.1, 21.5], [B - 0.02, B + 0.55], white, 'btu');
  for (const k of [-1, 1])
    slab(
      out,
      'carved',
      F,
      [k * 1.35 - 0.38, k * 1.35 + 0.38],
      [29.25, 31.7],
      [D + 0.4, D + 0.55],
      bright,
      'btu',
    );
  for (const y of [24.5, 21.5])
    for (const k of [-1, 1])
      panel(out, 'marble', F, k * 3.45 - 1.15, k * 3.45 + 1.15, y - 0.06, y + 0.06, 4.67, line);
  // bells
  const reach = (y) => along(M_B, y);
  for (const [y0, y1, r] of [
    [33.4, 35.9, 1.15],
    [35.9, 38, 0.97],
    [38, 40.2, 0.85],
  ]) {
    const d = (reach(y0) + reach(y1)) / 2 - 0.1,
      c = [MAIN[0] + Math.sin(a) * d, MAIN[1] + Math.cos(a) * d];
    halfLathe(
      out,
      'carved',
      c,
      [
        [r * 0.75, y0 - 0.35],
        [r, y0],
        [r * 0.86, y0 + 0.2],
        [r * 0.6, y1 - 0.35],
      ],
      deg,
      6,
      bright,
    );
  }
  // shallow courses on the bay
  for (const y of [34.4, 36.8, 39, 41.4]) {
    const w = along(M_C, y) - 0.1,
      d = reach(y) + 0.05;
    panel(out, 'marble', F, -w, w, y, y + 0.12, d, line);
  }
  lathe(
    out,
    'carved',
    [MAIN[0] + Math.sin(a) * reach(40.6), MAIN[1] + Math.cos(a) * reach(40.6)],
    [
      [0.56, 39.8],
      [0.5, 40.45],
      [0.02, 40.75],
    ],
    6,
    bright,
  );
}
/** The outer half of a turned body, for reliefs on a wall that faces `deg`. */
function halfLathe(out, slot, [cx, cz], profile, deg, sides, tint) {
  const p = (i, [r, y]) => {
    const a = deg * DEG + ((i / sides) * 2 - 1) * (Math.PI / 2);
    return [cx + r * Math.sin(a), y, cz + r * Math.cos(a)];
  };
  for (let j = 0; j + 1 < profile.length; j++)
    for (let i = 0; i < sides; i++) {
      const [a, b] = [profile[j], profile[j + 1]],
        t = deg * DEG + (((i + 0.5) / sides) * 2 - 1) * (Math.PI / 2),
        dy = b[1] - a[1];
      quad(
        out,
        slot,
        p(i, a),
        p(i + 1, a),
        p(i + 1, b),
        p(i, b),
        [Math.sin(t) * dy, a[0] - b[0], Math.cos(t) * dy],
        tint,
      );
    }
}
function disc(out, F, s, y, r, d, slot = 'carved', tint = shade) {
  const p = (k) =>
    at(F, s + r * Math.sin((k * Math.PI) / 4), y + r * Math.cos((k * Math.PI) / 4), d);
  for (let i = 1; i < 7; i++) tri(out, slot, p(0), p(i), p(i + 1), F.n, tint);
}

/** The two sizes of side spire: foot, belt, spire line, reliefs, crown. */
const OUTER = {
  x: 23,
  z: -7.8,
  foot: ROOF - 0.1,
  belt: 19.1,
  base: 21.6,
  a: 3.4,
  line: [
    [21.6, 3.36],
    [24.2, 3.15],
    [26.6, 2.72],
    [28.6, 2.22],
    [30.3, 1.76],
  ],
  neck: [1.45, 31.1],
  wheel: [31, 2.42, 12],
  crown: [32.4, 34.1, 34.3, 35.4, 36.6],
  relief: [
    [1.32, 27.1],
    [0.8, 25.3],
  ],
  mini: 24.1,
  niche: [15.2, 17.7],
  disc: 18.35,
};
const INNER = {
  x: 11.4,
  z: -7.8,
  foot: HIGH - 0.1,
  belt: 19.25,
  base: 20.75,
  a: 2.85,
  line: [
    [20.75, 2.82],
    [22.8, 2.68],
    [24.8, 2.35],
    [26.55, 1.94],
  ],
  neck: [1.5, 27.6],
  wheel: [27.5, 2.08, 11],
  crown: [28.8, 29.75, 29.9, 31.2, 32],
  relief: [
    [0.95, 24.7],
    [0.62, 23.4],
  ],
  mini: 22.6,
  niche: [15.6, 18],
  disc: 0,
};
function sideTower(out, m, S, detail) {
  const c = [m * S.x, S.z],
    b = 0.28,
    ring = (y, a, w = 0) => [y, a + w, a + b + w, a * 0.64],
    s = (S.base - S.belt) / 2.5;
  const [yt, at0] = S.line[S.line.length - 1],
    neck = [S.neck[0], S.neck[1]];
  if (!detail) {
    const l = S.line;
    squares(
      out,
      c,
      [
        [S.foot, S.a + 0.12],
        [S.belt, S.a + 0.12],
        [S.base - s, S.a + 0.45],
        [S.base, S.a + 0.12],
        [l[l.length - 2][0], l[l.length - 2][1] + 0.12],
        [yt, at0],
        [neck[1], neck[0] * 0.8],
      ],
      white,
    );
    return crown(out, c, S.wheel[0], S.wheel[1], S.wheel[2], S.crown, 0);
  }
  if (detail < 2)
    squares(
      out,
      c,
      [
        [S.foot, S.a + b],
        [S.belt, S.a + b],
        [S.base - s, S.a + 0.6],
        [S.base, S.a + 0.6],
      ],
      white,
    );
  const belt = [
    ring(S.belt, S.a),
    ring(S.belt + s * 0.2, S.a, 0.18),
    ring(S.belt + s * 0.85, S.a, 0.18),
    ring(S.belt + s, S.a, 0.42),
    ring(S.belt + s * 1.35, S.a, 0.42),
    ring(S.belt + s * 1.45, S.a, 0.14),
    ring(S.base - s * 0.35, S.a, 0.32),
    ring(S.base, S.a, 0.32),
  ];
  const curve =
    detail > 1 ? S.line : S.line.filter((_, i) => i % 2 === 0 || i + 1 === S.line.length);
  stack(
    out,
    'marble',
    c,
    [
      ...(detail > 1 ? [ring(S.foot, S.a), ...belt] : [ring(S.base, S.a, 0.3)]),
      ...curve.map(([y, a]) => ring(y, a)),
      [yt + 0.02, 0.2, 0.2, 0.1],
    ],
    white,
  );
  lathe(out, 'marble', c, [[neck[0], yt], neck], detail > 1 ? 8 : 5, shade);
  crown(out, c, S.wheel[0], S.wheel[1], S.wheel[2], S.crown, detail);
  for (let q = 0; q < 4; q++) {
    const F = frame(c[0], c[1], q * 90),
      front = (y) => along(S.line, y) + b;
    // two smaller spires in relief, one on the other
    S.relief
      .slice(0, detail)
      .forEach(([w, top], i) =>
        relief(
          out,
          F,
          w,
          S.base,
          top,
          (y) => front(y) + 0.3 * (i + 1),
          0.3 * (i + 1) + 0.1,
          detail,
        ),
      );
    niche(out, F, S, S.a + b, detail);
    if (S.disc) disc(out, F, 0, S.disc, 0.32, S.a + b + 0.04, 'glass', dark);
    if (detail < 2) continue;
    for (const k of [-1, 1]) {
      panel(
        out,
        'marble',
        F,
        k * S.a * 0.82 - S.a * 0.18,
        k * S.a * 0.82 + S.a * 0.18,
        14.55,
        14.65,
        S.a + 0.03,
        line,
      );
      for (let j = 0; j < 4; j++) {
        const y = S.mini + 0.2 + (j * (yt - S.mini - 0.8)) / 3,
          a = along(S.line, y);
        // a course that runs out into the face at its top
        const [l, q, e] = [
          k * a * 0.83 - a * 0.19,
          k * a * 0.83 + a * 0.19,
          along(S.line, y + 0.34) - 0.02,
        ];
        quad(
          out,
          'carved',
          at(F, l, y, a + 0.13),
          at(F, q, y, a + 0.13),
          at(F, q, y + 0.34, e),
          at(F, l, y + 0.34, e),
          F.n,
          bright,
        );
        quad(
          out,
          'carved',
          at(F, l, y, a + 0.13),
          at(F, q, y, a + 0.13),
          at(F, q, y, a - 0.02),
          at(F, l, y, a - 0.02),
          DOWN,
          bright,
        );
      }
    }
  }
  // small spires at the four corners over the belt
  if (detail > 1)
    for (const [i, k] of [
      [1, 1],
      [1, -1],
      [-1, -1],
      [-1, 1],
    ]) {
      const o = S.a * 0.83,
        e = S.a * 0.2;
      lathe(
        out,
        'carved',
        [c[0] + i * o, c[1] + k * o],
        [
          [e * 1.42, S.base - 0.02],
          [e * 1.3, S.base + (S.mini - S.base) * 0.62],
          [0.03, S.mini + 0.4],
        ],
        4,
        bright,
      );
    }
}
/** A small spire in relief on a face that leans in; `d(y)` is its front, `deep` its depth. */
function relief(out, F, w, y0, y1, d, deep, detail) {
  const ys = [y0, y1],
    half = (y) => w * (1 - 0.3 * Math.pow((y - y0) / (y1 - y0), 1.6)),
    p = (s, y, back) => at(F, s * half(y), y, d(y) - (back ? deep : 0));
  for (let i = 0; i + 1 < ys.length; i++) {
    const [a, b] = [ys[i], ys[i + 1]];
    quad(out, 'carved', p(-1, a), p(1, a), p(1, b), p(-1, b), add(F.n, [0, 0.15, 0]), bright);
    for (const s of [-1, 1])
      quad(
        out,
        'marble',
        p(s, a, 1),
        p(s, a),
        p(s, b),
        p(s, b, 1),
        F.s.map((v) => v * s),
        shade,
      );
  }
  const r = half(y1),
    e = d(y1);
  slab(
    out,
    'carved',
    F,
    [-r * 1.15, r * 1.15],
    [y1, y1 + r * 0.45],
    [e - deep, e + 0.12],
    bright,
    detail > 1 ? 'b' : 'blru',
  );
  const q = [
    at(F, -r * 0.85, y1 + r * 0.45, e),
    at(F, r * 0.85, y1 + r * 0.45, e),
    at(F, 0, y1 + r * 1.9, e - deep * 0.9),
  ];
  tri(out, 'carved', ...q, add(F.n, [0, 0.3, 0]), bright);
  if (detail > 1)
    for (const s of [-1, 1])
      tri(
        out,
        'marble',
        at(F, s * r * 0.85, y1 + r * 0.45, e),
        at(F, s * r * 0.85, y1 + r * 0.45, e - deep),
        q[2],
        add(
          F.s.map((v) => v * s),
          [0, 0.5, 0],
        ),
        shade,
      );
}
const add = (a, b) => a.map((v, i) => v + b[i]);
/** Blind niche with a bent hood low on the side spires. */
function niche(out, F, S, d, detail) {
  const [y0, y1] = S.niche,
    w = S.a * 0.27;
  panel(out, 'glass', F, -w * 0.55, w * 0.55, y0, y1 - 0.75, d + 0.03, dim);
  if (detail < 2) return;
  for (const k of [-1, 1])
    slab(
      out,
      'carved',
      F,
      [k * w * 0.85 - 0.13, k * w * 0.85 + 0.13],
      [y0, y1 - 0.65],
      [d - 0.02, d + 0.25],
      bright,
      'btu',
    );
  slab(out, 'carved', F, [-w * 1.25, w * 1.25], [y0 - 0.35, y0], [d - 0.02, d + 0.45], bright, 'b');
  const h = [
    at(F, -w * 1.4, y1 - 0.65, d + 0.4),
    at(F, w * 1.4, y1 - 0.65, d + 0.4),
    at(F, 0, y1, d + 0.3),
  ];
  tri(out, 'carved', ...h, F.n, bright);
  for (const k of [0, 1])
    tri(
      out,
      'carved',
      h[k],
      h[2],
      at(F, k ? w * 1.4 : -w * 1.4, y1 - 0.65, d - 0.02),
      add(
        [0, 0.6, 0],
        F.s.map((v) => v * (k ? 1 : -1)),
      ),
      white,
    );
  tri(
    out,
    'carved',
    at(F, 0, y1, d - 0.02),
    h[2],
    at(F, -w * 1.4, y1 - 0.65, d - 0.02),
    add([0, 0.6, 0], neg(F.s)),
    white,
  );
  tri(
    out,
    'carved',
    at(F, 0, y1, d - 0.02),
    h[2],
    at(F, w * 1.4, y1 - 0.65, d - 0.02),
    add([0, 0.6, 0], F.s),
    white,
  );
  quad(
    out,
    'carved',
    h[0],
    h[1],
    at(F, w * 1.4, y1 - 0.65, d - 0.02),
    at(F, -w * 1.4, y1 - 0.65, d - 0.02),
    DOWN,
    shade,
  );
}

// ---------------------------------------------------------------- building

/** Rear part with its rounded corners. */
const ARC = [
  [15.8, -13.2],
  [15.2, -15.6],
  [13.6, -17.4],
  [11.2, -18.5],
  [8.5, -18.9],
];
const SIDE = [
  [17.5, 10.8],
  [18.9, 10.8],
  [18.9, 12],
  [25.2, 12],
  [25.2, 11.2],
  [27.6, 11.2],
  [27.6, -0.8],
  [30.4, -0.8],
  [30.4, -11.6],
  [25.1, -11.6],
  [25.1, -12.2],
  [20.5, -12.2],
  [20.5, -10.9],
  [15.8, -10.9],
];
const LOW = both([[9, 12.6], [9, 9.6], [13.75, 9.6], [13.75, 14.6], [17.5, 14.6], ...SIDE, ...ARC]),
  UPPER = both([
    [9, 14.2],
    [9, 11.4],
    [14.05, 11.4],
    [14.05, 13.6],
    [17.5, 13.6],
    ...SIDE,
    [15.8, -2.5],
  ]),
  REAR = both([[15.8, -2.5], [15.8, -10.9], ...ARC]);
const isFront = ({ a, b }) => a[1] > -2.6 && b[1] > -2.6 && a[1] < -2.4 && b[1] < -2.4,
  isJoint = ({ a, b }) =>
    Math.abs(a[0]) === 15.8 && Math.abs(b[0]) === 15.8 && Math.max(a[1], b[1]) > -2.6;
const underSlab = ({ a, b }) =>
  (a[1] + b[1]) / 2 > 9 && Math.max(Math.abs(a[0]), Math.abs(b[0])) < 17.6;

/** Window: raised frame, dark field, pale lattice. */
function pane(out, F, s, half, y0, y1, detail, blind = false) {
  if (detail > 1)
    slab(
      out,
      'carved',
      F,
      [s - half - 0.2, s + half + 0.2],
      [y0 - 0.16, y1 + 0.2],
      [-0.02, 0.09],
      white,
      'b',
    );
  const d = detail > 1 ? 0.1 : 0.03;
  if (blind)
    return panel(
      out,
      'marble',
      F,
      s - half,
      s + half,
      y0,
      y1,
      d + 0.01,
      blind === true ? shade : blind,
    );
  panel(out, 'glass', F, s - half, s + half, y0, y1, d, detail > 1 ? dark : dim);
  if (detail < 2) return;
  const n = half > 0.5 ? 2 : 1,
    m = Math.min(4, Math.round((y1 - y0) / 0.6));
  for (let i = 1; i <= n; i++)
    panel(
      out,
      'carved',
      F,
      s - half + (2 * half * i) / (n + 1) - 0.05,
      s - half + (2 * half * i) / (n + 1) + 0.05,
      y0,
      y1,
      d + 0.03,
      bright,
    );
  for (let i = 1; i < m; i++)
    panel(
      out,
      'carved',
      F,
      s - half,
      s + half,
      y0 + ((y1 - y0) * i) / m - 0.05,
      y0 + ((y1 - y0) * i) / m + 0.05,
      d + 0.02,
      bright,
    );
}
/** Arched window: lattice below, plain field in the arch, banded hood around it. */
function arched(out, F, s, half, y0, y1, detail, band = 0.42) {
  const spring = y1 - half * 0.95,
    rim = (k) => arch(half + k, spring, half * 0.95 + k, 6).map(([x, h]) => [s + x, h]);
  pane(out, F, s, half, y0, spring, Math.min(detail, detail > 1 ? 2 : 1));
  const lineOf = arch(half, spring, half * 0.95, detail > 1 ? 6 : 3);
  for (let i = 0; i + 1 < lineOf.length; i++)
    tri(
      out,
      'carved',
      at(F, s, spring, 0.05),
      at(F, s + lineOf[i][0], lineOf[i][1], 0.05),
      at(F, s + lineOf[i + 1][0], lineOf[i + 1][1], 0.05),
      F.n,
      shade,
    );
  if (detail < 2) return;
  const a = rim(0.08),
    b = rim(0.08 + band);
  for (let i = 0; i < 6; i++) {
    quad(
      out,
      'carved',
      at(F, ...a[i], 0.2),
      at(F, ...a[i + 1], 0.2),
      at(F, ...b[i + 1], 0.2),
      at(F, ...b[i], 0.2),
      F.n,
      white,
    );
    quad(
      out,
      'carved',
      at(F, ...b[i], -0.02),
      at(F, ...b[i + 1], -0.02),
      at(F, ...b[i + 1], 0.2),
      at(F, ...b[i], 0.2),
      add(
        [0, 1, 0],
        F.s.map((v) => v * (b[i][0] + b[i + 1][0] - 2 * s)),
      ),
      white,
    );
    quad(
      out,
      'carved',
      at(F, ...a[i], 0),
      at(F, ...a[i + 1], 0),
      at(F, ...a[i + 1], 0.2),
      at(F, ...a[i], 0.2),
      add(
        [0, -1, 0],
        F.s.map((v) => v * (2 * s - a[i][0] - a[i + 1][0])),
      ),
      shade,
    );
  }
  for (const k of [-1, 1])
    quad(
      out,
      'carved',
      at(F, s + k * (half + 0.08), spring, 0),
      at(F, s + k * (half + 0.08 + band), spring, 0),
      at(F, s + k * (half + 0.08 + band), spring, 0.2),
      at(F, s + k * (half + 0.08), spring, 0.2),
      DOWN,
      shade,
    );
}
/** Marble rail with rows of small openings, a coping and a post at each end. */
function rail(out, F, half, y0, y1, detail, carved = false) {
  const t = 0.26;
  slab(
    out,
    'carved',
    F,
    [-half, half],
    [y0, y1],
    [-t, 0.03],
    carved ? cream : white,
    detail > 1 ? 'u' : 'ulr',
  );
  if (detail < 2 || half < 0.5) return;
  const n = Math.max(1, Math.round((half * 2) / 2.2)),
    w = (half * 2) / n;
  for (let i = 0; i < n; i++) {
    const c = (i + 0.5) * w - half;
    if (carved)
      panel(
        out,
        'carved',
        F,
        c - w / 2 + 0.12,
        c + w / 2 - 0.12,
        y0 + 0.16,
        y1 - 0.16,
        0.045,
        creamDark,
      );
    else
      for (const h of [0.36, 0.64])
        panel(
          out,
          'glass',
          F,
          c - w / 2 + 0.22,
          c + w / 2 - 0.22,
          y0 + (y1 - y0) * h - 0.1,
          y0 + (y1 - y0) * h + 0.1,
          0.045,
          dim,
        );
  }
}
/** Tapered corner finial with rings and a tip. */
function finial(out, x, z, y, h, r, detail) {
  const p =
    detail > 1
      ? [
          [r * 1.3, y],
          [r * 0.98, y + h * 0.07],
          [r * 0.76, y + h * 0.56],
          [r * 0.4, y + h * 0.74],
          [0.02, y + h],
        ]
      : [
          [r * 1.1, y],
          [r * 0.8, y + h * 0.6],
          [0.02, y + h],
        ];
  lathe(out, 'carved', [x, z], p, 4, bright);
}
const knob = (out, x, z, y, r = 0.3) =>
  lathe(
    out,
    'carved',
    [x, z],
    [
      [r * 0.6, y],
      [r, y + r * 1.1],
      [0.02, y + r * 2.9],
    ],
    4,
    bright,
  );
/** Low ribbed dome with a tip on a round neck. */
function lotus(out, x, z, y, r, detail) {
  const n = detail > 1 ? 20 : 7;
  lathe(
    out,
    'carved',
    [x, z],
    [
      [r * 0.8, y],
      [r * 0.8, y + r * 0.22],
    ],
    detail > 1 ? 10 : 4,
    white,
  );
  lathe(
    out,
    'carved',
    [x, z],
    [
      [r * 0.8, y + r * 0.2],
      [r, y + r * 0.44],
      [r * 0.8, y + r * 0.78],
      [r * 0.2, y + r * 0.95],
    ],
    n,
    bright,
    { wave: detail > 1 ? (i) => (i % 2 ? 0.96 : 1.04) : null },
  );
  lathe(
    out,
    'carved',
    [x, z],
    detail > 1
      ? [
          [r * 0.2, y + r * 0.93],
          [r * 0.24, y + r * 1.15],
          [r * 0.08, y + r * 1.32],
          [0.02, y + r * 1.75],
        ]
      : [
          [r * 0.24, y + r * 0.93],
          [0.02, y + r * 1.75],
        ],
    detail > 1 ? 6 : 4,
    bright,
  );
}

function walls(out, detail) {
  const joint = (e) => !isJoint(e) && !isFront(e);
  if (!detail) {
    prism(out, 'marble', LOW, T, SLAB + 0.1, wallLow, { top: false });
    skin(out, 'marble', UPPER, SLAB, 12, wallFar, joint);
    flat(out, 'roof', UPPER, ROOF, roofTint);
    prism(out, 'marble', REAR, SLAB, HIGH + 1.2, wallFar, { top: false });
    flat(out, 'roof', REAR, HIGH, roofTint);
    return;
  }
  skin(out, 'marble', LOW, T, SLAB + 0.1, wallLow);
  if (detail > 1)
    ledge(out, 'carved', LOW, 0.38, SLAB - 0.15, SLAB + 0.1, shade, (e) => !underSlab(e));
  // the middle level closes its roofs at the height of the rails
  const fine = detail > 1,
    top = fine ? ROOF : 12.1;
  skin(out, 'marble', UPPER, SLAB + 0.08, ROOF, wallTint, joint);
  ledge(out, 'carved', UPPER, 0.45, ROOF - 0.3, ROOF, bright, joint);
  if (!fine) skin(out, 'carved', UPPER, ROOF, top, white, joint);
  flat(out, 'roof', UPPER, top, roofTint);
  // the rear part stands above the front roof
  for (const e of edges(REAR))
    panel(
      out,
      'marble',
      e.F,
      -e.half,
      e.half,
      isJoint(e) || isFront(e) ? ROOF - 0.02 : SLAB + 0.08,
      HIGH,
      0,
      wallTint,
    );
  ledge(out, 'carved', REAR, 0.5, HIGH - 0.4, HIGH, bright);
  if (detail > 1)
    for (const e of edges(REAR))
      if (!isJoint(e) && !isFront(e))
        panel(out, 'carved', e.F, -e.half, e.half, 10.85, 11.05, 0.03, line);
  if (!fine) skin(out, 'carved', REAR, HIGH, 14.8, white);
  flat(out, 'roof', REAR, fine ? HIGH : 14.8, roofTint);
  if (!fine) return;
  for (const e of edges(UPPER))
    if (joint(e) && !(e.a[1] === 14.2 && e.b[1] === 14.2))
      rail(out, e.F, e.half, ROOF, 12.1, detail);
  for (const e of edges(REAR)) rail(out, e.F, e.half, HIGH, 14.8, isFront(e) ? 1 : detail);
}
function openings(out, detail) {
  for (const m of [-1, 1]) {
    const f = (x, z) => frame(m * x, z, 0),
      r = (x, z) => frame(m * x, z, 180);
    // front, upper storey
    arched(out, f(22.35, 12), 0, 0.8, 7.5, 9.75, detail);
    arched(out, f(11.7, 11.4), 0, 0.78, 7.2, 9.95, detail);
    pane(out, f(15.9, 13.6), 0, 0.68, 7.3, 9.65, detail);
    pane(out, f(7.1, 14.2), 0, 0.56, 7.3, 9.65, detail);
    arched(out, f(3.65, 14.2), 0, 0.66, 7.3, 9.95, detail, 0.3);
    pane(out, f(26.2, 11.2), 0, 0.55, 7.5, 9.6, detail, true);
    pane(out, f(18.2, 10.8), 0, 0.35, 7.5, 9.6, detail);
    // front, lower storey
    pane(out, f(22.4, 12), 0, 0.95, 2.7, 5.5, detail, shade);
    pane(out, f(26.2, 11.2), 0, 0.45, 2.7, 5.5, detail, cream);
    pane(out, f(16.3, 14.6), 0, 0.85, 3.2, 5.6, detail, cream);
    pane(out, f(11.5, 9.6), 0, 0.82, FLOOR, 5.15, detail);
    // sides
    for (const [y0, y1] of [
      [7.3, 9.7],
      [2.9, 5.1],
    ]) {
      for (const z of [8, 2.4]) pane(out, frame(m * 27.6, z, m * 90), 0, 0.85, y0, y1, detail);
      for (const z of [-3.8, -8.6]) pane(out, frame(m * 30.4, z, m * 90), 0, 0.85, y0, y1, detail);
      // rear corners
      pane(out, r(28, -11.6), 0, 0.36, y0, y1 - 0.2, detail);
      pane(out, r(18.9, -10.9), 0, 0.72, y0, y1 - 0.6, detail);
      pane(out, r(16.8, -10.9), 0, 0.45, y0, y1 - 0.2, detail);
      pane(out, r(6.65, -18.9), 0, 0.42, y0, y1 - 0.1, detail);
    }
    arched(out, r(23.6, -12.2), 0, 0.78, 7.35, 9.75, detail);
    pane(out, r(23.6, -12.2), 0, 0.85, 3.1, 4.9, detail);
    // rounded rear
    const A = side([ARC[2][0] * m, ARC[2][1]], [ARC[3][0] * m, ARC[3][1]]),
      B = side([ARC[3][0] * m, ARC[3][1]], [ARC[4][0] * m, ARC[4][1]]),
      C = side([ARC[1][0] * m, ARC[1][1]], [ARC[2][0] * m, ARC[2][1]]);
    for (const Q of [A, B, C])
      if (Q.F.n[2] > 0) Object.assign(Q, { F: { o: Q.F.o, s: neg(Q.F.s), n: neg(Q.F.n) } });
    for (const [y0, y1] of [
      [7.5, 9.55],
      [3.1, 5.1],
    ]) {
      pane(out, B.F, 0, 0.95, y0, y1, detail, true);
      pane(out, A.F, 0, 0.6, y0, y1, detail, true);
      pane(out, C.F, 0, 0.5, y0, y1, detail);
    }
    if (detail)
      for (const [G, s, w] of [
        [r(6.65, -18.9), 0, 0.42],
        [r(2.95, -18.9), 0, 0.65],
        [B.F, 0, 0.75],
        [A.F, 0, 0.4],
        [C.F, 0, 0.4],
      ])
        pane(out, G, s, w, 11.45, 12.2, 1);
    arched(out, r(2.95, -18.9), 0, 0.72, 7.5, 9.6, detail);
  }
  arched(out, frame(0, 14.2, 0), 0, 1.08, 7.3, 10.1, detail, 0.5);
  arched(out, frame(0, -18.9, 180), 0, 0.72, 7.5, 9.6, detail);
  pane(out, frame(0, -18.9, 180), 0, 0.65, 11.45, 12.2, Math.min(detail, 1));
  if (detail > 1)
    for (const x of [5.04, 2.31])
      for (const m of [-1, 1]) {
        lathe(
          out,
          'carved',
          [m * x, 14.45],
          [
            [0.34, BALCONY],
            [0.27, 7.5],
            [0.26, 9.9],
            [0.42, 10.2],
            [0.42, 10.62],
          ],
          6,
          white,
        );
      }
}
/** Bent gable over a window on the rail line, with a pierced disc. */
function gable(out, F, half, y0, y1, d, detail) {
  const n = detail > 1 ? 8 : 4,
    y = (t) => y0 + (y1 - y0) * Math.pow(Math.cos((t * Math.PI) / 2), 0.9);
  for (let i = 0; i < n; i++) {
    const a = -1 + (2 * i) / n,
      b = -1 + (2 * (i + 1)) / n,
      p = (t, h, e) => at(F, t * half, h, e);
    quad(
      out,
      'carved',
      p(a, ROOF - 0.02, d),
      p(b, ROOF - 0.02, d),
      p(b, y(b), d),
      p(a, y(a), d),
      F.n,
      bright,
    );
    quad(
      out,
      'carved',
      p(a, y(a), d),
      p(b, y(b), d),
      p(b, y(b), -0.5),
      p(a, y(a), -0.5),
      add(
        [0, 1, 0],
        F.s.map((v) => v * (a + b)),
      ),
      white,
    );
    if (detail > 1)
      quad(
        out,
        'carved',
        p(a, ROOF, -0.5),
        p(b, ROOF, -0.5),
        p(b, y(b), -0.5),
        p(a, y(a), -0.5),
        neg(F.n),
        shade,
      );
  }
  if (detail < 2) return;
  // shadow below the bent cornice
  for (let i = 0; i < 6; i++) {
    const [a, b] = [i, i + 1].map((k) => -1 + k / 3);
    tri(
      out,
      'carved',
      at(F, 0, ROOF, d + 0.02),
      at(F, a * half * 0.72, ROOF + 0.6 * Math.cos((a * Math.PI) / 2), d + 0.02),
      at(F, b * half * 0.72, ROOF + 0.6 * Math.cos((b * Math.PI) / 2), d + 0.02),
      F.n,
      line,
    );
  }
  disc(out, F, 0, y1 - 0.6, 0.27, d + 0.02);
}
function roofline(out, detail) {
  const C = frame(0, 14.2, 0);
  // middle of the front: raised parapet with panels, stepped base and ribbed dome
  slab(out, 'carved', C, [-5.5, 5.5], [ROOF - 0.02, 12.95], [-0.45, 0.12], bright, 'u');
  for (const k of [-1, 1]) {
    rail(out, frame(k * 7, 14.2, 0), 1.5, ROOF, 12.6, detail);
    box(out, 'carved', [k * 8.75 - 0.42, k * 8.75 + 0.42], [ROOF - 0.02, 13], [13.42, 14.3], white);
    finial(out, k * 8.75, 13.86, 13, 2.45, 0.42, detail);
    if (detail > 1) {
      pane(out, C, k * 4, 1.05, 11.4, 12.5, 1, shade);
      disc(out, C, k * 4, 11.95, 0.4, 0.17, 'carved', bright);
      for (const s of [2.9, 3.9, 4.9]) knob(out, k * s, 14, 12.93, 0.27);
    }
  }
  gable(out, C, 2.4, 11.5, 13.3, 0.4, detail);
  box(out, 'carved', [-2.45, 2.45], [ROOF, 13.9], [9.2, 13.8], white);
  box(out, 'carved', [-2.1, 2.1], [13.85, 14.75], [9.5, 13.5], bright);
  lotus(out, 0, 11.5, 14.7, 2.2, detail);
  for (const m of [-1, 1]) {
    // bay with a small dome, step block with vases, corner with its bent gable
    gable(out, frame(m * 11.6, 11.4, 0), 1.7, 12, 12.95, 0.08, detail);
    lotus(out, m * 11.6, 10.75, 12.7, 0.95, detail);
    slab(
      out,
      'carved',
      frame(m * 15.8, 13.6, 0),
      [-1.75, 1.75],
      [ROOF - 0.02, 12.8],
      [-0.4, 0.1],
      bright,
      'u',
    );
    if (detail > 1) for (const s of [-1.3, 0, 1.3]) knob(out, m * 15.8 + s, 13.4, 12.78, 0.29);
    gable(out, frame(m * 22.3, 12, 0), 1.9, 12, 13.3, 0.1, detail);
    if (detail > 1) knob(out, m * 22.3, 11.8, 13.2, 0.33);
    finial(out, m * 27.25, 10.85, 12.05, 2.6, 0.5, detail);
    for (const x of detail > 1 ? [30.05, 26.7] : [30.05])
      finial(out, m * x, -11.35, 12.05, 2.9, 0.5, detail);
    // rear corner pedestal
    if (detail > 1)
      box(out, 'carved', [m * 21 - 0.65, m * 21 + 0.65], [ROOF, 13], [-12.25, -11.2], white);
    if (detail > 1) finial(out, m * 21, -11.7, 13, 2.1, 0.46, detail);
    // rounded rear: pedestals with two finials, end finials
    slab(
      out,
      'carved',
      frame(m * 6.95, -18.9, 180),
      [-1.9, 1.9],
      [HIGH - 0.02, 15.6],
      [-0.7, 0.1],
      bright,
      'u',
    );
    if (detail > 1)
      for (const x of [5.6, 8.3]) finial(out, m * x, -18.55, 15.58, 2.2, 0.42, detail);
    if (detail > 1) for (const x of [6.55, 7.35]) knob(out, m * x, -18.55, 15.58, 0.26);
    finial(out, m * 14.4, -15.4, 14.78, 2.2, 0.4, detail);
  }
  box(out, 'carved', [-2.25, 2.25], [HIGH - 0.02, 15.9], [-19, -15.4], bright);
  lotus(out, 0, -17.2, 15.85, 1.75, detail);
}
/** Turned marble column with base and capital. */
function column(out, x, z, y0, y1, r, detail) {
  if (detail < 2)
    return prism(out, 'carved', rect(x - r, x + r, z - r, z + r), y0, y1, white, { top: false });
  prism(
    out,
    'carved',
    rect(x - r * 1.35, x + r * 1.35, z - r * 1.35, z + r * 1.35),
    y0,
    y0 + 0.75,
    white,
  );
  lathe(
    out,
    'carved',
    [x, z],
    [
      [r * 1.05, y0 + 0.75],
      [r * 0.88, y1 - 0.95],
      [r * 1.35, y1 - 0.75],
      [r * 1.1, y1 - 0.5],
    ],
    6,
    white,
  );
  prism(
    out,
    'carved',
    rect(x - r * 1.6, x + r * 1.6, z - r * 1.6, z + r * 1.6),
    y1 - 0.5,
    y1,
    white,
    { top: false },
  );
  flat(
    out,
    'carved',
    rect(x - r * 1.6, x + r * 1.6, z - r * 1.6, z + r * 1.6),
    y1 - 0.5,
    shade,
    false,
  );
}
function porch(out, detail) {
  // floor and balcony of the front
  const low = [
      [9.6, 19.2],
      [9.6, 15.2],
      [18.9, 15.2],
      [18.9, 9.5],
    ],
    deck = [...low.map(([x, z]) => [-x, z]).reverse(), ...low].reverse();
  prism(out, 'carved', deck, SLAB, BALCONY, shade, { topTint: paving });
  flat(out, 'carved', deck, SLAB, inside, false);
  const floorHalf = [
    [9.3, 19.3],
    [9.3, 15],
    [17.5, 15],
    [17.5, 9.5],
  ];
  prism(
    out,
    'stone',
    [...floorHalf.map(([x, z]) => [-x, z]).reverse(), ...floorHalf].reverse(),
    T,
    FLOOR,
    terraceWall,
    { topTint: paving },
  );
  if (detail) {
    rail(out, frame(0, 19.2, 0), 9.6, BALCONY - 0.02, 8.05, detail, true);
    for (const m of [-1, 1]) {
      rail(out, frame(m * 9.6, 17.2, m * 90), 2, BALCONY - 0.02, 8.05, detail, true);
      rail(out, frame(m * 14.25, 15.2, 0), 4.65, BALCONY - 0.02, 8.05, detail, true);
      rail(
        out,
        frame(m * 18.9, 13.1, m * 90),
        2.1,
        BALCONY - 0.02,
        8.05,
        Math.min(detail, 1),
        true,
      );
    }
  } else
    slab(out, 'carved', frame(0, 19.2, 0), [-9.6, 9.6], [BALCONY, 8.05], [-0.3, 0], cream, 'ulr');
  for (const m of [-1, 1]) {
    for (const x of [2.3, 5.3, 8.65]) column(out, m * x, 18.65, FLOOR, SLAB, 0.27, detail);
    if (detail) for (const x of [9.55, 13.25]) column(out, m * x, 14.4, FLOOR, SLAB, 0.27, detail);
    const W = frame(0, 12.6, 0);
    if (detail) {
      pane(out, W, m * 4, 0.64, 3.4, 5.3, detail > 1 ? 2 : 1, detail > 1 ? creamDark : dim);
      pane(out, W, m * 7.2, 0.7, 3.2, 5.25, detail, bright);
    }
  }
  const W = frame(0, 12.6, 0);
  panel(out, 'glass', W, -1.15, 1.15, FLOOR, 5.2, 0.04, dark);
  if (detail > 1) {
    for (const k of [-1, 1])
      slab(
        out,
        'carved',
        W,
        [k * 1.4 - 0.25, k * 1.4 + 0.25],
        [FLOOR, 5.6],
        [-0.02, 0.14],
        cream,
        'btu',
      );
    slab(out, 'carved', W, [-1.65, 1.65], [5.2, 5.6], [-0.02, 0.18], cream, 'b');
  }
  // rear porch
  box(out, 'carved', [-6.3, 6.3], [6.6, 7.05], [-24, -18.8], bright, true, paving);
  box(out, 'stone', [-6, 6], [T, 3.05], [-23.8, -18.8], terraceWall, false, paving);
  if (detail)
    for (const [i, y] of [
      [1, 2.68],
      [2, 2.32],
    ])
      slab(out, 'stone', frame(0, -23.8, 180), [-5.6, 5.6], [T, y], [-0.02, 0.4 * i], paving, 'bu');
  for (const x of [-4.6, -1.55, 1.55, 4.6]) column(out, x, -23.4, 3.05, 6.6, 0.27, detail);
  const R = frame(0, -18.9, 180);
  for (const s of [-3.05, 0, 3.05])
    panel(out, 'glass', R, s - 0.95, s + 0.95, 3.05, 5.5, 0.04, detail > 1 ? dark : dim);
}

/** Terrace with stairs front and rear, the open rooms below its front edge and the lamp columns. */
function terrace(out, detail) {
  const F = frame(0, 41, 0);
  const ring = both([
    [8.2, 36.5],
    [8.2, 41],
    [20.8, 41],
    [20.8, 19.5],
    [33.5, 19.5],
    [33.5, -36.5],
  ]);
  flat(out, 'stone', ring, T, paving);
  const front = (e) => e.a[1] === 41 && e.b[1] === 41;
  skin(
    out,
    'stone',
    ring,
    BASE,
    T,
    terraceWall,
    (e) => !front(e) && !(e.a[1] === 36.5 && e.b[1] === 36.5),
  );
  for (const m of [-1, 1]) {
    const q = (a, b) => (m > 0 ? [a, b] : [-b, -a]);
    // solid end blocks, lintel, dark rooms between pillars
    slab(out, 'stone', F, q(8.2, 10.9), [BASE, T + 0.02], [-0.1, 0], terraceWall, 'btu');
    slab(out, 'stone', F, q(19.6, 20.8), [BASE, T + 0.02], [-0.1, 0], terraceWall, 'btu');
    panel(out, 'glass', F, ...q(10.9, 19.6), 0, T, detail ? -1.6 : -0.02, detail ? dark : dim);
    if (detail) {
      panel(out, 'stone', F, ...q(10.9, 19.6), BASE, 0.02, 0, terraceWall);
      for (const x of [10.9, 19.6])
        quad(
          out,
          'stone',
          at(F, m * x, 0, 0),
          at(F, m * x, 0, -1.6),
          at(F, m * x, T, -1.6),
          at(F, m * x, T, 0),
          [x < 15 ? m : -m, 0, 0],
          inside,
        );
      flat(out, 'stone', rect(...q(10.9, 19.6), 39.4, 41), 0.02, paving);
      flat(out, 'stone', rect(...q(10.9, 19.6), 39.4, 41), T - 0.02, inside, false);
      for (const x of [13.6, 16.8])
        slab(
          out,
          'stone',
          F,
          [m * x - 0.28, m * x + 0.28],
          [0, T],
          [-0.5, -0.02],
          terraceWall,
          'btu',
        );
    }
    // parapet on the front and along the stairs
    slab(out, 'stone', F, q(8.2, 20.8), [T - 0.01, 3.1], [-0.4, 0.06], terraceWall, 'u');
    slab(
      out,
      'stone',
      frame(m * 20.8, 30.25, m * 90),
      [-10.4, 10.4],
      [T - 0.01, 3.1],
      [-0.35, 0],
      terraceWall,
      'u',
    );
    slab(
      out,
      'stone',
      frame(m * 8.2, 38.6, m * -90),
      [-2, 2],
      [T - 0.01, 3.1],
      [-0.35, 0],
      terraceWall,
      'u',
    );
    if (detail > 1) {
      slab(out, 'stone', F, q(8.1, 20.9), [3.1, 3.25], [-0.5, 0.14], paving, '');
      panel(out, 'carved', F, ...q(9.2, 10), 1.05, 2.2, 0.08, creamDark);
    }
    if (detail)
      for (const [x, z, y] of [
        [9.8, 40.6, 3.1],
        [20.3, 40.6, 3.1],
        [6.2, -36, T],
      ].slice(0, detail + 1))
        lamp(out, m * x, z, y, detail);
  }
  // stairs
  const flights = [
    [frame(0, 36.5, 0), 8.2, 6.2, 11],
    [frame(0, -36.5, 180), 5.5, 5.5, 10],
  ];
  for (const [G, w, run, n] of flights) {
    const k = detail > 1 ? n : 4;
    if (!detail) {
      quad(
        out,
        'stone',
        at(G, -w, T, 0),
        at(G, w, T, 0),
        at(G, w, 0, run),
        at(G, -w, 0, run),
        add(G.n, UP),
        paving,
      );
      for (const s of [-1, 1])
        tri(
          out,
          'stone',
          at(G, s * w, T, 0),
          at(G, s * w, 0, 0),
          at(G, s * w, 0, run),
          G.s.map((v) => v * s),
          terraceWall,
        );
      continue;
    }
    for (let i = 0; i < k; i++) {
      const y = (T * (k - i)) / k,
        d = (run * i) / k,
        e = (run * (i + 1)) / k;
      panel(out, 'stone', G, -w, w, i + 1 === k ? BASE : y - T / k, y, e, terraceWall);
      quad(
        out,
        'stone',
        at(G, -w, y, d),
        at(G, w, y, d),
        at(G, w, y, e),
        at(G, -w, y, e),
        UP,
        paving,
      );
      for (const s of [-1, 1])
        quad(
          out,
          'stone',
          at(G, s * w, BASE, d),
          at(G, s * w, BASE, e),
          at(G, s * w, y, e),
          at(G, s * w, y, d),
          G.s.map((v) => v * s),
          terraceWall,
        );
    }
  }
}
function lamp(out, x, z, y, detail) {
  box(out, 'carved', [x - 0.36, x + 0.36], [y - 0.02, y + 0.95], [z - 0.36, z + 0.36], white);
  if (detail < 2)
    return box(out, 'carved', [x - 0.2, x + 0.2], [y + 0.9, y + 3.5], [z - 0.2, z + 0.2], white);
  lathe(
    out,
    'carved',
    [x, z],
    [
      [0.24, y + 0.93],
      [0.17, y + 3],
      [0.26, y + 3.1],
      [0.03, y + 3.55],
    ],
    4,
    white,
  );
  box(out, 'carved', [x - 0.75, x + 0.75], [y + 3.05, y + 3.15], [z - 0.05, z + 0.05], white, true);
  for (const s of [-0.7, 0.7])
    lathe(
      out,
      'carved',
      [x + s, z],
      [
        [0.08, y + 3.1],
        [0.22, y + 3.3],
        [0.02, y + 3.5],
      ],
      4,
      bright,
    );
}

/** Far level: the same masses in plain faces. */
function far(out) {
  terrace(out, 0);
  walls(out, 0);
  prism(out, 'carved', rect(-9.6, 9.6, 11, 19.2), SLAB, 8, cream, { topTint: paving });
  flat(out, 'carved', rect(-9.6, 9.6, 11, 19.2), SLAB, inside, false);
  for (const m of [-1, 1]) {
    slab(out, 'carved', frame(m * 14.2, 15.2, 0), [-4.7, 4.7], [SLAB, 8], [-4, 0], cream, 'bu');
    slab(out, 'carved', frame(m * 7.2, 18.9, 0), [-1.7, 1.7], [T, SLAB], [-0.4, 0], shade, 'btu');
    panel(out, 'glass', frame(m * 11.4, 9.6, 0), -1.8, 1.8, T, SLAB, 0.05, dim);
    finial(out, m * 27.2, 10.8, 12, 2.7, 0.55, 0);
    for (const [F, w] of [
      [frame(m * 22.3, 12, 0), 0.9],
      [frame(m * 11.6, 11.4, 0), 0.8],
      [frame(m * 4, 14.2, 0), 1.2],
      [frame(m * 23.6, -12.2, 180), 0.8],
      [frame(m * 3, -18.9, 180), 1],
    ])
      panel(out, 'glass', F, -w, w, 7.4, 9.6, 0.04, dim);
    panel(out, 'glass', frame(m * 27.6, 5.2, m * 90), -3.5, 3.5, 7.6, 9.4, 0.04, dim);
  }
  panel(out, 'glass', frame(0, 12.6, 0), -5, 5, T, SLAB, 0.05, dim);
  slab(out, 'carved', frame(0, 14.2, 0), [-5.5, 5.5], [11.9, 13], [-0.6, 0.1], bright, 'u');
  for (const [z, y, r] of [
    [11.5, 14.4, 2.2],
    [-17.2, 15.8, 1.8],
  ]) {
    box(out, 'carved', [-2.2, 2.2], [11.9, y], [z - 1.6, z + 1.6], bright);
    lathe(
      out,
      'carved',
      [0, z],
      [
        [r * 0.8, y],
        [r, y + r * 0.45],
        [r * 0.2, y + r],
        [0.02, y + r * 1.7],
      ],
      5,
      bright,
    );
  }
  mainTower(out, 0);
  for (const m of [-1, 1]) for (const S of [OUTER, INNER]) sideTower(out, m, S, 0);
}
function build(detail) {
  return (out) => {
    terrace(out, detail);
    walls(out, detail);
    openings(out, detail);
    porch(out, detail);
    roofline(out, detail);
    mainTower(out, detail);
    for (const m of [-1, 1]) for (const S of [OUTER, INNER]) sideTower(out, m, S, detail);
  };
}
export const buildMaster = build(2);
export const buildDistrict = build(1);
export const buildSkyline = far;
