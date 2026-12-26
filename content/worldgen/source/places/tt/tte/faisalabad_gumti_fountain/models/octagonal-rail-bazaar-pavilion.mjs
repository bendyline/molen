/**
 * Gumti, Faisalabad: an open eight-sided pavilion of rusticated white masonry with paired red Tuscan
 * columns at the corners, a frieze of red triglyphs and rings, a wide eight-sided cornice and a pale dome.
 *
 * Model axes: +Z the arch that looks along Rail Bazaar to Qaiseri Gate, +X to the right as seen from
 * there, y 0 the roadway of the roundabout. Shape and heights are read from two open photographs.
 */
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';

export const surfaces = {
  wall: { graph: 'plaster_lime', slot: 'wall', roughness: 0.88, metallic: 0 },
  trim: {
    localRef: 'palette:#fefefe',
    name: 'Red painted columns, joints and frieze',
    slot: 'trim',
    roughness: 0.8,
    metallic: 0,
  },
  roof: { graph: 'concrete_plain', slot: 'roof', roughness: 0.86, metallic: 0 },
  base: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.9, metallic: 0 },
  rails: { graph: 'metal_painted', slot: 'trim', roughness: 0.6, metallic: 0.15 },
  water: {
    localRef: 'palette:#ffffff',
    name: 'Still water of the small basin',
    slot: 'foundation',
    roughness: 0.3,
    metallic: 0.05,
  },
};

const white = rgb('e4ddd0'),
  white2 = rgb('d2cabb'),
  far = rgb('dacdc0'),
  farFrieze = rgb('cfb8ab'),
  inner = rgb('b9b1a2'),
  red = rgb('a5685f'),
  redDark = rgb('8a4c45'),
  rose = rgb('b9857a'),
  dome = rgb('cfc7b6'),
  stone = rgb('c2bbac'),
  paving = rgb('a8a398'),
  kerbDark = rgb('55534f'),
  kerbYellow = rgb('c9ae5c'),
  iron = rgb('5f3230'),
  pool = rgb('6f8f92');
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

const T8 = Math.tan(Math.PI / 8),
  R8 = 1 / Math.cos(Math.PI / 8);
/** Heights in meters over the roadway. */
const PLATFORM = 0.2,
  FLOOR = 0.66,
  SPRING = 3.12,
  CAPITAL = 4.5,
  EAVES = 5.68;
/** Distance of the wall faces from the middle, and half the width of an arch. */
const OUT = 3.1,
  IN = 2.45,
  HALF = 0.6;

/** Eight-sided ring profile with flat sides toward the arches; radii are given to the flat sides. */
const ring8 = (out, slot, profile, tint, cap = false) =>
  lathe(
    out,
    slot,
    [0, 0],
    profile.map(([r, y]) => [r * R8, y]),
    8,
    tint,
    { cap },
  );
/** A flat round plate on a wall. */
function plate(out, slot, F, s, h, r, d, n, tint) {
  const p = (i) => {
    const a = (i * 2 * Math.PI) / n;
    return at(F, s + r * Math.cos(a), h + r * Math.sin(a), d);
  };
  for (let i = 0; i < n; i++) {
    tri(out, slot, at(F, s, h, d), p(i), p(i + 1), F.n, tint);
    const m = ((i + 0.5) * 2 * Math.PI) / n,
      side = F.s.map((v, k) => v * Math.cos(m) + (k === 1 ? Math.sin(m) : 0));
    quad(
      out,
      slot,
      p(i),
      p(i + 1),
      at(
        F,
        s + r * Math.cos(((i + 1) * 2 * Math.PI) / n),
        h + r * Math.sin(((i + 1) * 2 * Math.PI) / n),
        d - 0.07,
      ),
      at(
        F,
        s + r * Math.cos((i * 2 * Math.PI) / n),
        h + r * Math.sin((i * 2 * Math.PI) / n),
        d - 0.07,
      ),
      side,
      tint,
    );
  }
}
/** Ashlar blocks and wedge stones over the red joint color of the wall. */
function stones(out, F) {
  const d = [OUT - 0.02, OUT + 0.035],
    joint = 0.025,
    courses = 8,
    step = (SPRING - FLOOR) / courses,
    edge = OUT * T8;
  for (let i = 0; i < courses; i++)
    for (const k of [-1, 1])
      slab(
        out,
        'wall',
        F,
        k < 0 ? [-edge, -HALF] : [HALF, edge],
        [FLOOR + i * step + (i ? joint : 0), FLOOR + (i + 1) * step - joint],
        d,
        white,
        'b',
      );
  // Wedges run from the arch to a box between the columns.
  const wide = 0.86,
    top = CAPITAL - 0.03,
    n = 7,
    rim = (a) => {
      const c = Math.cos(a),
        s = Math.sin(a),
        t = Math.min(
          Math.abs(c) > 1e-6 ? wide / Math.abs(c) : 9,
          s > 1e-6 ? (top - SPRING) / s : 9,
        );
      return [t * c, SPRING + t * s];
    },
    corner = Math.atan2(top - SPRING, wide);
  for (let i = 0; i < n; i++) {
    const a0 = (Math.PI * i) / n + 0.035,
      a1 = (Math.PI * (i + 1)) / n - 0.035,
      mid = (a0 + a1) / 2,
      onArc = (a) => [HALF * Math.cos(a), SPRING + HALF * Math.sin(a)];
    const far = [rim(a0)];
    for (const c of [corner, Math.PI - corner]) if (c > a0 && c < a1) far.push(rim(c));
    far.push(rim(a1));
    const poly = [onArc(a0), ...far, onArc(a1), onArc(mid)];
    const mean = poly.reduce(
      (m, p) => [m[0] + p[0] / poly.length, m[1] + p[1] / poly.length],
      [0, 0],
    );
    for (const [a, b, c] of clip(poly))
      tri(out, 'wall', at(F, ...a, d[1]), at(F, ...b, d[1]), at(F, ...c, d[1]), F.n, white);
    poly.forEach((a, j) => {
      const b = poly[(j + 1) % poly.length],
        away = [a[1] - b[1], b[0] - a[0]],
        sign =
          away[0] * ((a[0] + b[0]) / 2 - mean[0]) + away[1] * ((a[1] + b[1]) / 2 - mean[1]) < 0
            ? -1
            : 1;
      quad(
        out,
        'wall',
        at(F, ...a, d[0]),
        at(F, ...b, d[0]),
        at(F, ...b, d[1]),
        at(F, ...a, d[1]),
        F.s.map((v, q) => sign * (v * away[0] + (q === 1 ? away[1] : 0))),
        white,
      );
    });
  }
  // Courses beside the wedges, behind and outside the columns.
  const rows = 4,
    high = (top - SPRING) / rows;
  for (let i = 0; i < rows; i++)
    for (const k of [-1, 1])
      slab(
        out,
        'wall',
        F,
        k < 0 ? [-edge, -wide - joint] : [wide + joint, edge],
        [SPRING + i * high + joint, SPRING + (i + 1) * high - (i === rows - 1 ? 0 : joint)],
        d,
        white,
        'b',
      );
}
function side(out, i, detail) {
  const F = frame(0, 0, i * 45),
    B = { o: [0, 0, 0], s: F.s.map((v) => -v), n: neg(F.n) },
    n = [4, 8, 12][detail],
    o = {
      s: 0,
      half: HALF,
      sill: FLOOR,
      spring: SPRING,
      rise: HALF,
      n,
      depth: OUT - IN,
      open: true,
      side: ['wall', detail === 2 ? white2 : far],
    };
  wall(
    out,
    detail === 2 ? 'trim' : 'wall',
    F,
    -OUT * T8,
    OUT * T8,
    FLOOR,
    CAPITAL,
    OUT,
    detail === 2 ? redDark : far,
    [o],
  );
  wall(out, 'wall', B, -IN * T8, IN * T8, FLOOR, CAPITAL, -IN, inner, [{ ...o, depth: 0 }]);
  if (detail === 2) stones(out, F);
  // Paired columns, one on each side of every corner.
  for (const s of [-0.95, 0.95]) {
    const [x, , z] = at(F, s, 0, OUT + 0.17);
    if (!detail) {
      slab(out, 'trim', F, [s - 0.17, s + 0.17], [FLOOR, CAPITAL], [OUT, OUT + 0.34], red, 'btu');
      continue;
    }
    const shaft = [
      [0.215, FLOOR + 0.2],
      [0.21, 2.2],
      [0.175, CAPITAL - 0.3],
    ];
    if (detail === 2) {
      lathe(
        out,
        'trim',
        [x, z],
        [
          [0.27, FLOOR],
          [0.27, FLOOR + 0.12],
          ...shaft,
          [0.21, CAPITAL - 0.26],
          [0.19, CAPITAL - 0.2],
          [0.26, CAPITAL - 0.12],
        ],
        10,
        red,
      );
      slab(
        out,
        'trim',
        F,
        [s - 0.27, s + 0.27],
        [CAPITAL - 0.12, CAPITAL],
        [OUT, OUT + 0.45],
        redDark,
        'b',
      );
    } else {
      lathe(out, 'trim', [x, z], [[0.24, FLOOR], shaft[0], shaft[2], [0.25, CAPITAL]], 6, red);
    }
  }
  // Pedestal block under the pair of columns at the corner after this side.
  const G = frame(0, 0, (i + 1) * 45),
    P = (Q, s, d) => {
      const [x, , z] = at(Q, s, 0, d);
      return [x, z];
    },
    e = OUT + 0.45,
    a = HALF + 0.02;
  prism(
    out,
    'base',
    [P(F, a, IN), P(F, a, e), P(F, e * T8, e), P(G, -a, e), P(G, -a, IN), P(F, IN * T8, IN)],
    PLATFORM - 0.05,
    FLOOR,
    stone,
  );
  // Two steps up to the arch.
  if (detail) {
    slab(out, 'base', F, [-a, a], [PLATFORM - 0.05, 0.36], [IN, OUT + 0.4], stone, 'blr');
    slab(out, 'base', F, [-a, a], [0.36, 0.51], [IN, OUT + 0.08], stone, 'blru');
  }
  slab(
    out,
    'base',
    F,
    [-a, a],
    [detail ? 0.51 : PLATFORM - 0.05, FLOOR],
    [IN, OUT - 0.24],
    stone,
    'blru',
  );
  if (detail) frieze(out, F, detail);
}
/** Red triglyphs and rings, and the brackets under the cornice. */
function frieze(out, F, detail) {
  const d = 3.45,
    y0 = 4.9,
    y1 = 5.5;
  for (const s of [-0.98, 0, 0.98]) {
    if (detail === 1) {
      slab(out, 'trim', F, [s - 0.15, s + 0.15], [y0, y1], [d - 0.02, d + 0.04], red, 'b');
      continue;
    }
    slab(out, 'trim', F, [s - 0.17, s + 0.17], [y1 - 0.08, y1], [d - 0.02, d + 0.06], redDark, 'b');
    slab(out, 'trim', F, [s - 0.17, s + 0.17], [y0, y0 + 0.07], [d - 0.02, d + 0.06], redDark, 'b');
    for (const k of [-0.11, 0, 0.11])
      slab(
        out,
        'trim',
        F,
        [s + k - 0.032, s + k + 0.032],
        [y0 + 0.07, y1 - 0.08],
        [d - 0.02, d + 0.05],
        redDark,
        'btu',
      );
    slab(out, 'trim', F, [s - 0.2, s + 0.2], [EAVES - 0.1, EAVES + 0.03], [d, d + 0.5], rose, 'bt');
  }
  for (const s of [-0.49, 0.49]) {
    plate(out, 'trim', F, s, 5.2, 0.17, d + 0.045, detail === 2 ? 14 : 6, redDark);
    if (detail === 2) {
      plate(out, 'wall', F, s, 5.2, 0.115, d + 0.08, 14, white);
      plate(out, 'trim', F, s, 5.2, 0.05, d + 0.115, 8, redDark);
    }
  }
}
function crown(out, detail) {
  const n = [10, 20, 40][detail];
  // Beam over the columns, open below toward the inside.
  ring8(
    out,
    'wall',
    [
      [IN, CAPITAL],
      [3.42, CAPITAL],
      [3.42, 4.78],
      [3.45, 4.78],
      [3.45, EAVES],
    ],
    detail ? white : farFrieze,
  );
  ring8(
    out,
    'wall',
    [
      [3.45, EAVES],
      [4.02, EAVES + 0.04],
      [4.02, EAVES + 0.1],
    ],
    white2,
  );
  ring8(
    out,
    'wall',
    [
      [4.02, EAVES + 0.1],
      [4.1, EAVES + 0.1],
      [4.1, EAVES + 0.2],
    ],
    white,
  );
  ring8(
    out,
    'roof',
    [
      [4.1, EAVES + 0.2],
      [3.55, 5.98],
      [0, 5.98],
    ],
    rose,
  );
  // Ceiling of the room.
  flat(
    out,
    'wall',
    Array.from({ length: 8 }, (_, i) => [
      IN * R8 * Math.sin((i + 0.5) * (Math.PI / 4)),
      IN * R8 * Math.cos((i + 0.5) * (Math.PI / 4)),
    ]),
    CAPITAL,
    inner,
    false,
  );
  const drum =
    detail === 2
      ? [
          [3.5, 5.97],
          [3.42, 6.12],
          [3.16, 6.44],
          [3.18, 6.5],
          [3.18, 6.58],
          [3.02, 6.6],
        ]
      : [
          [3.5, 5.97],
          [3.1, 6.6],
        ];
  lathe(out, 'roof', [0, 0], drum, n, rose, { turn: 0 });
  const r = 2.92,
    rise = 1.92,
    rows = [3, 5, 9][detail],
    foot = drum[drum.length - 1];
  const shell = Array.from({ length: rows + 1 }, (_, i) => {
    const a = (i / rows) * (Math.PI / 2);
    return [Math.max(0, r * Math.cos(a)), 6.6 + rise * Math.sin(a)];
  });
  if (foot[0] > r) shell.unshift(foot);
  lathe(out, 'roof', [0, 0], shell, n, dome, { turn: 0 });
}
/** Round island with a painted kerb and an iron fence. */
function island(out, detail) {
  const n = [16, 32, 48][detail],
    r = 5.35;
  lathe(
    out,
    'base',
    [0, 0],
    [
      [r, -0.7],
      [r, PLATFORM],
      [0, PLATFORM],
    ],
    n,
    paving,
    { turn: 0 },
  );
  if (detail === 2)
    for (let i = 0; i < n; i++) {
      const p = (a, q, y) => [q * Math.sin(a), y, q * Math.cos(a)],
        a = (i * 2 * Math.PI) / n,
        b = ((i + 1) * 2 * Math.PI) / n,
        m = (a + b) / 2,
        tint = i % 2 ? kerbDark : kerbYellow,
        o = r + 0.04,
        h = PLATFORM + 0.04;
      quad(
        out,
        'base',
        p(a, o, -0.4),
        p(b, o, -0.4),
        p(b, o, h),
        p(a, o, h),
        [Math.sin(m), 0, Math.cos(m)],
        tint,
      );
      quad(out, 'base', p(a, o, h), p(b, o, h), p(b, r - 0.16, h), p(a, r - 0.16, h), UP, tint);
      quad(
        out,
        'base',
        p(a, r - 0.16, PLATFORM),
        p(b, r - 0.16, PLATFORM),
        p(b, r - 0.16, h),
        p(a, r - 0.16, h),
        [-Math.sin(m), 0, -Math.cos(m)],
        tint,
      );
    }
  if (!detail) return;
  const posts = detail === 2 ? 32 : 16,
    f = 5,
    w = 2 * f * Math.sin(Math.PI / posts),
    d = f * Math.cos(Math.PI / posts);
  for (let i = 0; i < posts; i++) {
    const F = frame(0, 0, ((i + 0.5) * 360) / posts),
      g = detail === 2 ? 0.035 : 0.05;
    slab(out, 'rails', F, [-w / 2 - g, -w / 2 + g], [PLATFORM, 1.85], [d - g, d + g], iron, 'u');
    for (const y of detail === 2 ? [0.45, 1.6] : [1.55])
      slab(
        out,
        'rails',
        F,
        [-w / 2 + g, w / 2 - g],
        [y - 0.03, y + 0.03],
        [d - 0.02, d + 0.02],
        iron,
        'lr',
      );
    if (detail === 2)
      for (const s of [-0.24, 0, 0.24])
        slab(
          out,
          'rails',
          F,
          [s - 0.015, s + 0.015],
          [0.48, 1.57],
          [d - 0.015, d + 0.015],
          iron,
          'tu',
        );
  }
}
function basin(out, detail) {
  const n = [8, 12, 24][detail];
  flat(
    out,
    'base',
    Array.from({ length: 8 }, (_, i) => [
      IN * R8 * Math.sin((i + 0.5) * (Math.PI / 4)),
      IN * R8 * Math.cos((i + 0.5) * (Math.PI / 4)),
    ]),
    FLOOR,
    stone,
  );
  if (!detail) return;
  lathe(
    out,
    'base',
    [0, 0],
    [
      [1.2, FLOOR],
      [1.2, 1.1],
      [1.05, 1.1],
      [1.05, 0.98],
    ],
    n,
    white2,
    { turn: 0 },
  );
  lathe(
    out,
    'water',
    [0, 0],
    [
      [1.05, 0.98],
      [0, 0.98],
    ],
    n,
    pool,
    { turn: 0 },
  );
  if (detail === 2)
    lathe(
      out,
      'base',
      [0, 0],
      [
        [0.16, 0.98],
        [0.11, 1.5],
        [0.36, 1.68],
        [0.36, 1.74],
        [0, 1.72],
      ],
      12,
      stone,
      { turn: 0 },
    );
}
function build(out, detail) {
  for (let i = 0; i < 8; i++) side(out, i, detail);
  crown(out, detail);
  island(out, detail);
  basin(out, detail);
}
/** The far level is drawn without textures: each tint is multiplied by the mean tone of the surface that stands there near by. */
const PLAIN = {
  wall: [0.86, 0.83, 0.73],
  roof: [0.71, 0.71, 0.68],
  base: [0.71, 0.71, 0.68],
  rails: [0.91, 0.91, 0.91],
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
